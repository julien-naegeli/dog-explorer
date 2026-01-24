/* Orchestrator: runs one or all sources. Start with Labrador Retriever by default. */
import { log } from "crawlee";
import fs from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { RawBreed } from "./sources/types";

const ROOT = path.resolve(process.cwd());
const RAW_DIR = path.join(ROOT, "data", "raw");

async function ensureDirs() {
  await fs.mkdir(RAW_DIR, { recursive: true });
}

export async function writeJsonl(targetPath: string, items: RawBreed[]) {
  const lines = items.map((i) => JSON.stringify(i));
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const tmpPath = `${targetPath}.${unique}.tmp`;
  await fs.writeFile(tmpPath, lines.join("\n") + (lines.length ? "\n" : ""));
  await fs.rename(tmpPath, targetPath);
}

// Serialize writes per file to avoid concurrent rename collisions
const writeLocks = new Map<string, Promise<void>>();
async function writeJsonlLocked(targetPath: string, items: RawBreed[]) {
  const prev = writeLocks.get(targetPath) ?? Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(async () => {
      await writeJsonl(targetPath, items);
    });
  writeLocks.set(targetPath, next);
  await next;
}

export interface CrawlOptions {
  source?: string; // one of: akc, wagwalking, gooddog, purina, kennelclub_uk, chewy, dogtime, dogell
  onlyBreed?: string; // if provided, scrape only this exact breed name (case-insensitive) - deprecated, use onlyBreeds
  onlyBreeds?: string[]; // if provided, scrape only these breed names (case-insensitive)
  concurrency?: number; // parallel pages for extraction
  rpm?: number; // max requests per minute
  limit?: number; // cap number of breeds processed for the source
  discoverOnly?: boolean; // if true, only run discovery phase, don't extract individual breeds
  saveToDb?: boolean; // if true, save to database instead of JSONL (currently only dogtime supports this)
}

export async function crawlAll({ source, onlyBreed, onlyBreeds, concurrency, rpm, limit, discoverOnly, saveToDb }: CrawlOptions = {}) {
  // Merge onlyBreed into onlyBreeds for backwards compatibility
  const breedFilter = onlyBreeds ?? (onlyBreed ? [onlyBreed] : undefined);
  
  // Dynamic import for database saving (only when needed)
  let dogtimeDb: typeof import('./sources/dogtime-db') | null = null;
  let chewyDb: typeof import('./sources/chewy-db') | null = null;
  let akcDb: typeof import('./sources/akc-db') | null = null;
  
  if (saveToDb) {
    if (source === 'dogtime') {
      dogtimeDb = await import('./sources/dogtime-db');
      if (!dogtimeDb.isDatabaseAvailable()) {
        console.warn('⚠️ Database not available. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.');
        console.log('Falling back to JSONL output.');
        dogtimeDb = null;
      }
    } else if (source === 'chewy') {
      chewyDb = await import('./sources/chewy-db');
      if (!chewyDb.isDatabaseAvailable()) {
        console.warn('⚠️ Database not available. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.');
        console.log('Falling back to JSONL output.');
        chewyDb = null;
      }
    } else if (source === 'akc') {
      akcDb = await import('./sources/akc-db');
      if (!akcDb.isDatabaseAvailable()) {
        console.warn('⚠️ Database not available. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.');
        console.log('Falling back to JSONL output.');
        akcDb = null;
      }
    }
  }
  // Avoid JSON5 parse errors from stale Crawlee storage by purging on start
  if (!process.env.CRAWLEE_PURGE_ON_START) process.env.CRAWLEE_PURGE_ON_START = "1";
  await ensureDirs();
  // Suppress Crawlee internal INFO spam; we'll print our own concise progress lines.
  log.setLevel(log.LEVELS.WARNING);

  // Dynamic import per source
  const sources = source ? [source] : ["akc", "wagwalking", "gooddog", "purina", "kennelclub_uk", "chewy", "dogtime", "dogell"];

  for (const src of sources) {
    const mod = await import(`./sources/${src}.js`).catch(async () => import(`./sources/${src}.ts`));
    const { discover, extractMany } = mod as {
      discover: () => Promise<Array<{ name: string; url: string }>>;
      extractMany: (
        urls: string[],
        options: { maxConcurrency?: number; maxRPM?: number; onProgress?: (done: number, total: number, name?: string) => void }
      ) => Promise<RawBreed[]>;
    };

    const maxRPM = Math.max(60, Number(rpm ?? 240));
    const maxConcurrency = Math.max(1, Number(concurrency ?? 6));

    const all = await discover();
    let candidates = (() => {
      if (!breedFilter || breedFilter.length === 0) return all;
      const targets = breedFilter.map(b => b.trim().toLowerCase());
      return all.filter((b) => targets.includes(b.name.trim().toLowerCase()));
    })();
    if (!breedFilter && typeof limit === 'number' && limit > 0) {
      candidates = candidates.slice(0, limit);
    }
    if (candidates.length === 0) {
      log.warning(`[${src}] No candidates matching '${breedFilter?.join(", ") ?? ""}'.`);
      continue;
    }
    
    // When filtering specific breeds, use append mode to accumulate results
    const isAppendMode = breedFilter && breedFilter.length > 0;

    const outPath = path.join(RAW_DIR, `${src}.jsonl`);

    // Update mode: merge into existing JSONL instead of truncating
    // For WagWalking hybrid-only updates, default update keys to ["mix_of"].
    const envUpdateKeys = (process.env.UPDATE_FIELDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const wagHybridOnly = process.env.WAG_ONLY_HYBRID === "1";
    const inferredUpdateKeys = wagHybridOnly && src === "wagwalking" ? ["mix_of"] : [];
    const updateKeys = envUpdateKeys.length ? envUpdateKeys : inferredUpdateKeys;
    const isUpdateMode = updateKeys.length > 0;

    // Load existing entries if updating
    const existingByUrl = new Map<string, RawBreed>();
    if (isUpdateMode) {
      try {
        const prev = await fs.readFile(outPath, "utf8");
        prev
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .forEach((l) => {
            try {
              const obj = JSON.parse(l) as RawBreed;
              if (obj?.url) existingByUrl.set(obj.url, obj);
            } catch {}
          });
      } catch {}
    }

    // Save-as-you-go only when not in update mode and not in discover-only mode
    // Use append mode when filtering specific breeds to accumulate results
    const stream = isUpdateMode || discoverOnly ? null : createWriteStream(outPath, { flags: isAppendMode ? "a" : "w" });

    const total = candidates.length;
    let saved = 0;

    const results = discoverOnly ? [] : await extractMany(
      candidates.map((c) => c.url),
      {
        maxConcurrency,
        maxRPM,
        onProgress: (done, _total, name) => {
          const pct = ((done / total) * 100).toFixed(1);
          const label = name ? ` ${name}` : "";
          console.log(`[${src}] (${done}/${total}, ${pct}%)${label}`);
        },
      },
    );

    // Database saving mode
    const dbModule = dogtimeDb || chewyDb || akcDb;
    if (dbModule && results.length > 0) {
      console.log(`[${src}] Saving ${results.length} breeds to database...`);
      const dbResults = await dbModule.saveBreedsToDatabase(results.filter((r): r is RawBreed => r !== null));
      console.log(`[${src}] ✅ Saved ${dbResults.saved} breeds to database`);
      if (dbResults.failed > 0) {
        console.log(`[${src}] ⚠️ Failed to save ${dbResults.failed} breeds:`);
        dbResults.errors.forEach((errMsg: string) => console.log(`  - ${errMsg}`));
      }
      saved = dbResults.saved;
    } else {
      // Standard JSONL saving
      for (const rb of results) {
        if (!rb) continue;
        if (isUpdateMode) {
          const current = rb.url ? existingByUrl.get(rb.url) : undefined;
          if (current) {
            current.fields = current.fields || {};
            rb.fields = rb.fields || {};
            for (const k of updateKeys) {
              const v = (rb.fields as Record<string, unknown>)[k];
              if (v !== undefined) {
                (current.fields as Record<string, unknown>)[k] = v;
              }
            }
            const rbKeyDetails = (rb.fields as Record<string, unknown>)["key details"] as Record<string, unknown> | undefined;
            if (rbKeyDetails && typeof rbKeyDetails === "object") {
              const curKeyDetails = ((current.fields as Record<string, unknown>)["key details"] as Record<string, unknown> | undefined) ?? {};
              (current.fields as Record<string, unknown>)["key details"] = { ...curKeyDetails, ...rbKeyDetails };
            }
            existingByUrl.set(rb.url, current);
          } else if (rb.url) {
            existingByUrl.set(rb.url, rb);
          }
          saved += 1;
          await writeJsonlLocked(outPath, Array.from(existingByUrl.values()));
        } else if (stream) {
          stream.write(JSON.stringify(rb) + "\n");
          saved += 1;
        }
      }

      if (!isUpdateMode && !discoverOnly && stream) {
        await new Promise((res) => stream.end(res));
      }
    }
    
    if (discoverOnly) {
      console.log(`[${src}] DISCOVER-ONLY MODE: Found ${candidates.length} breed candidates (${total} total discovered)`);
      console.log(`[${src}] Sample breeds found:`);
      candidates.slice(0, 10).forEach((breed, index) => {
        console.log(`  ${index + 1}. ${breed.name} - ${breed.url}`);
      });
      if (candidates.length > 10) {
        console.log(`  ... and ${candidates.length - 10} more breeds`);
      }
    } else if (!dbModule) {
      console.log(`[${src}] wrote ${saved} raw entries to data/raw/${src}.jsonl`);
    }
  }
}

if (require.main === module) {
  crawlAll().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}


