import sourcesJson from "@/data/scrape/sources.json";
import progressJson from "@/data/scrape/progress.json";
import Link from "next/link";
import { SourcesArraySchema, ProgressMapSchema } from "@/data/scrape-schema";
import { Palette, Map, PenTool, Home } from "lucide-react";

const SOURCES = SourcesArraySchema.parse(sourcesJson);
const PROGRESS = ProgressMapSchema.parse(progressJson);

function percent(scraped: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((scraped / total) * 100));
}

function derivedStatus(scraped: number, total: number): "pending" | "running" | "done" {
  if (total === 0) return "pending";
  if (scraped >= total) return "done";
  return "running";
}

export default function AdminPage() {
  return (
    <main className="container mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin · Scraping Command Center</h1>
        <p className="text-muted-foreground mt-1">
          One-shot, local-only scraping. Storage: SQLite in-repo at <code className="rounded bg-muted px-1 py-0.5">data/scrape.sqlite</code>.
        </p>
      </div>

      {/* Quick Links */}
      <section className="rounded-xl border bg-background p-4">
        <h2 className="text-lg font-medium mb-4">Quick Links</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/icons"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted/50 hover:bg-muted transition-colors"
          >
            <Palette className="w-4 h-4" />
            <span>Activity Icons</span>
          </Link>
          <Link
            href="/test-exercise-maps"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted/50 hover:bg-muted transition-colors"
          >
            <Map className="w-4 h-4" />
            <span>Exercise Maps</span>
          </Link>
          <Link
            href="/test-sketches"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted/50 hover:bg-muted transition-colors"
          >
            <PenTool className="w-4 h-4" />
            <span>Sketches</span>
          </Link>
          <Link
            href="/test-living"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-muted/50 hover:bg-muted transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Living Environments</span>
          </Link>
        </div>
      </section>

      <section className="rounded-xl border bg-background p-4">
        <h2 className="text-lg font-medium">Sources</h2>
        <div className="mt-4 divide-y">
          {SOURCES.map((s) => {
            const scraped = PROGRESS[s.id]?.breeds.filter((b) => b.scraped).length || 0;
            const total = PROGRESS[s.id]?.breeds.length || 0;
            const status = derivedStatus(scraped, total);
            const pct = percent(scraped, total);
            return (
              <Link key={s.id} href={`/admin/sources/${s.id}`} className="block">
                <div className="py-3 grid grid-cols-1 md:grid-cols-5 md:items-center gap-2 hover:bg-muted/50 rounded-lg px-2 -mx-2">
                  <div className="md:col-span-2">
                    <div className="text-foreground">{s.name}</div>
                    <div className="text-xs text-muted-foreground">{s.url}</div>
                  </div>
                  <div className="text-sm">
                    <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs capitalize">
                      {status}
                    </span>
                  </div>
                  <div className="text-sm">
                    {scraped} / {total} pages
                  </div>
                  <div>
                    <div className="h-2 w-full rounded bg-muted" aria-hidden>
                      <div className="h-2 rounded bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1 text-right text-xs text-muted-foreground">{pct}%</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

    </main>
  );
}


