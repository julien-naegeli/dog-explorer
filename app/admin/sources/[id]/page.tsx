import sourcesJson from "@/data/scrape/sources.json";
import progressJson from "@/data/scrape/progress.json";
import { SourcesArraySchema, ProgressMapSchema, type SourceBreedEntry } from "@/data/scrape-schema";
import Link from "next/link";
import fs from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";

const SOURCES = SourcesArraySchema.parse(sourcesJson);
const PROGRESS = ProgressMapSchema.parse(progressJson);

export async function generateStaticParams() {
  return SOURCES.map((s) => ({ id: s.id }));
}

export default async function SourceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const source = SOURCES.find((s) => s.id === id);
  if (!source) return notFound();
  const progress = PROGRESS[id];

  const breeds: SourceBreedEntry[] = progress?.breeds ?? [];
  const scraped = breeds.filter((b) => b.scraped);
  const pending = breeds.filter((b) => !b.scraped);

  const dataPointKeys = [
    "size",
    "exercise",
    "shedding",
    "grooming",
    "trainability",
    "coat_length",
    "life_expectancy_years",
  ] as const;

  type RawSample = {
    source: string;
    url: string;
    original_name: string;
    images?: string[];
    fields?: Record<string, unknown>;
    text?: string;
  };

  async function readFirstRawEntry(src: string): Promise<RawSample | null> {
    const p = path.join(process.cwd(), "data", "raw", `${src}.jsonl`);
    try {
      const txt = await fs.readFile(p, "utf8");
      const line = txt.split("\n").find((l) => l.trim().length > 0);
      return line ? (JSON.parse(line) as unknown as RawSample) : null;
    } catch {
      return null;
    }
  }

  const rawSample: RawSample | null = await readFirstRawEntry(id);

  function FieldTable({ obj }: { obj: Record<string, unknown> }) {
    const entries = Object.entries(obj);
    return (
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="p-2 text-left w-48">Key</th>
            <th className="p-2 text-left">Value</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([k, v]) => (
            <tr key={k} className="border-b align-top">
              <td className="p-2 font-medium text-muted-foreground break-words">{k}</td>
              <td className="p-2 whitespace-pre-wrap break-words">
                {typeof v === "string" || typeof v === "number" || typeof v === "boolean"
                  ? String(v)
                  : Array.isArray(v)
                  ? JSON.stringify(v.slice(0, 6), null, 2)
                  : v && typeof v === "object"
                  ? JSON.stringify(v, null, 2)
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <main className="container mx-auto px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{source.name}</h1>
          <a href={source.url} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">
            {source.url}
          </a>
        </div>
        <Link href="/admin" className="text-sm text-muted-foreground hover:underline">← Back to Admin</Link>
      </div>

      <section className="rounded-xl border bg-background p-4">
        <h2 className="text-lg font-medium">Overview</h2>
        <div className="mt-2 text-sm text-muted-foreground">
          {scraped.length} scraped / {breeds.length} discovered
        </div>
      </section>

      <section className="rounded-xl border bg-background p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Step 1 · Discover breeds</h2>
          <form action={`/api/scrape/${id}/discover`} method="post">
            <button className="rounded border px-3 py-1 text-sm hover:bg-muted" type="submit">Run discovery</button>
          </form>
        </div>
        <div className="mt-3 text-sm text-muted-foreground">Breeds discovered on the directory page.</div>
        <ul className="mt-3 grid md:grid-cols-2 gap-2 text-sm">
          {breeds.map((b) => (
            <li key={b.slug} className="rounded border px-2 py-1">{b.name}</li>
          ))}
          {breeds.length === 0 && <li className="text-muted-foreground">No breeds discovered yet.</li>}
        </ul>
      </section>

      <section className="rounded-xl border bg-background p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Step 2 · Identify fields</h2>
          <form action={`/api/scrape/${id}/fields`} method="post">
            <button className="rounded border px-3 py-1 text-sm hover:bg-muted" type="submit">Detect fields</button>
          </form>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">Which data points are available for each breed on this source.</div>
        <div className="mt-4 overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2 text-left">Breed</th>
                <th className="p-2 text-left">Status</th>
                {dataPointKeys.map((k) => (
                  <th key={k} className="p-2 text-left capitalize">{k.replaceAll("_", " ")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {breeds.map((b) => (
                <tr key={b.slug} className="border-b">
                  <td className="p-2">{b.name}</td>
                  <td className="p-2">
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs ${b.scraped ? "" : "text-muted-foreground"}`}>
                      {b.scraped ? "scraped" : "pending"}
                    </span>
                  </td>
                  {dataPointKeys.map((k) => (
                    <td key={k} className="p-2">
                      {b.dataPoints[k] ? "✓" : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6">
          <h3 className="text-base font-medium">Raw sample</h3>
          <p className="text-sm text-muted-foreground mt-1">First entry from this source&apos;s raw JSONL file.</p>
          <div className="mt-3 rounded-lg border">
            <div className="px-3 py-2 border-b flex items-center justify-between">
              <div className="font-medium uppercase tracking-wide text-xs">{id}</div>
              {!rawSample && <span className="text-xs text-muted-foreground">No data</span>}
            </div>
            {rawSample ? (
              <div className="p-3 space-y-3">
                <div className="text-sm">
                  <div className="font-medium">Overview</div>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <div className="text-muted-foreground">source</div>
                    <div>{String(rawSample.source ?? "")}</div>
                    <div className="text-muted-foreground">original_name</div>
                    <div>{String(rawSample.original_name ?? "")}</div>
                    <div className="text-muted-foreground">url</div>
                    <div className="truncate" title={String(rawSample.url ?? "")}>{String(rawSample.url ?? "")}</div>
                    <div className="text-muted-foreground">images</div>
                    <div>{Array.isArray(rawSample.images) ? rawSample.images!.length : 0}</div>
                  </div>
                </div>
                {rawSample.fields && typeof rawSample.fields === "object" && (
                  <div>
                    <div className="font-medium text-sm mb-1">Fields</div>
                    <div className="max-h-80 overflow-auto rounded border">
                      <FieldTable obj={rawSample.fields as Record<string, unknown>} />
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-xl border bg-background p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Step 3 · Scrape breeds</h2>
          <form action={`/api/scrape/${id}/breeds`} method="post">
            <button className="rounded border px-3 py-1 text-sm hover:bg-muted" type="submit">Scrape all</button>
          </form>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">Track which breeds have been scraped and which are pending.</div>
        <div className="grid md:grid-cols-2 gap-4 mt-3">
          <div>
            <h3 className="font-medium">Pending</h3>
            <ul className="list-disc pl-5 text-sm mt-1">
              {pending.map((b) => (
                <li key={b.slug}>{b.name}</li>
              ))}
              {pending.length === 0 && <li className="text-muted-foreground">None</li>}
            </ul>
          </div>
          <div>
            <h3 className="font-medium">Scraped</h3>
            <ul className="list-disc pl-5 text-sm mt-1">
              {scraped.map((b) => (
                <li key={b.slug}>{b.name}</li>
              ))}
              {scraped.length === 0 && <li className="text-muted-foreground">None</li>}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}


