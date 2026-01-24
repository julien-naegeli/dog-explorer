import fs from "node:fs/promises";
import path from "node:path";

interface RawBreed {
  source: string;
  url: string;
  original_name: string;
  images?: string[];
  fields: Record<string, unknown>;
  text?: string;
}

type AtAGlanceEntry = {
  category: string;
  score?: number;
  description?: string;
  icon_name?: string;
};

async function readAllRaw(): Promise<RawBreed[]> {
  const p = path.join(process.cwd(), "data", "raw", "gooddog.jsonl");
  try {
    const txt = await fs.readFile(p, "utf8");
    return txt
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => JSON.parse(l) as RawBreed);
  } catch {
    return [];
  }
}

function titleCase(s: string): string {
  return s
    .replace(/[_-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default async function GoodDogSourcePage() {
  const items = await readAllRaw();
  const count = items.length;

  const sample = (() => {
    const byUrl = items.find((i) => /\/breeds\/bernese-mountain-dog/i.test(i.url));
    if (byUrl) return byUrl;
    const byNameLoose = items.find((i) => /bernese\s+mountain\s+dog/i.test(i.original_name.replace(/s$/i, "")));
    return byNameLoose || items[0] || null;
  })();

  const f = (sample?.fields as Record<string, unknown>) || {};
  const images = (Array.isArray(sample?.images) ? (sample?.images as string[]) : []) || [];
  const related = (f["related_breeds"] as Array<{ name: string; url: string }> | undefined) || [];
  const lifespanRange = (f["lifespan_years_range"] as [number, number] | undefined) || undefined;
  const atAGlance = (f["at_a_glance"] as Record<string, AtAGlanceEntry> | undefined) || undefined;
  const scorecard = (f["scorecard"] as Record<string, unknown> | undefined) || undefined;
  const temperamentList = (f["temperament_list"] as string[] | undefined) || undefined;
  const keyDetails = (f["key details"] as Record<string, unknown> | undefined) || undefined;
  const healthIssueDetails = (f["health_issues_details"] as Array<{ title: string; text: string }> | undefined) || [];
  const descriptionLd = (f["description_ld"] as string | undefined) || undefined;

  const lifespanText = (() => {
    if (Array.isArray(lifespanRange) && lifespanRange.length === 2) return `${lifespanRange[0]}–${lifespanRange[1]} years`;
    const ag = (atAGlance as Record<string, AtAGlanceEntry> | undefined)?.["lifespan"];
    return ag?.description || undefined;
  })();

  return (
    <main className="container mx-auto px-6 py-10 space-y-8">
      {/* Header card */}
      <section className="rounded-2xl border bg-background p-5 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://www.gooddog.com/favicon.ico"
          alt="Good Dog logo"
          width={32}
          height={32}
          className="rounded"
        />
        <div className="flex-1">
          <h1 className="text-xl font-semibold">Good Dog</h1>
          <a href="https://www.gooddog.com/directory/breeds" target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">
            gooddog.com/directory/breeds
          </a>
        </div>
        <div className="text-sm text-muted-foreground">{count} breeds</div>
      </section>

      {/* Sample breed card */}
      <section className="rounded-2xl border bg-background p-5">
        <h2 className="text-lg font-medium">Sample breed</h2>
        {!sample && <div className="mt-2 text-sm text-muted-foreground">No data.</div>}
        {sample && (
          <div className="mt-4 grid gap-6 lg:grid-cols-12">
            {/* Left: gallery + quick tags */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <div className="text-2xl font-semibold leading-tight">{sample.original_name}</div>
                <div className="text-sm text-muted-foreground break-all">
                  <a href={sample.url} target="_blank" rel="noreferrer" className="hover:underline">
                    {sample.url}
                  </a>
                </div>
              </div>

              {images.length > 0 && (
                <div className="space-y-2">
                  {/* Hero */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={images[0]}
                    alt={sample.original_name}
                    className="aspect-video w-full object-cover rounded-xl border"
                  />
                  {images.length > 1 && (
                    <div className="grid grid-cols-3 gap-2">
                      {images.slice(1, 7).map((src, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={i} src={src} alt="" className="aspect-square object-cover rounded-md border" />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Temperament tags */}
              {Array.isArray(temperamentList) && temperamentList.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {temperamentList.map((t, i) => (
                    <span key={i} className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs capitalize">{t}</span>
                  ))}
                </div>
              )}

              {/* Related breeds */}
              {Array.isArray(related) && related.length > 0 && (
                <div className="rounded-xl border p-3">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Related breeds</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {related.map((r, i) => (
                      <a key={i} href={r.url} target="_blank" rel="noreferrer" className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs hover:underline">
                        {r.name}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: details */}
            <div className="lg:col-span-8 grid gap-6">
              {/* At a glance */}
              <div className="rounded-2xl border p-4">
                <div className="text-sm font-medium mb-3">At a glance</div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {lifespanText && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Lifespan</div>
                      <div className="mt-1.5 font-medium">{lifespanText}</div>
                    </div>
                  )}
                  {atAGlance && Object.entries(atAGlance).map(([key, val]) => {
                    if (!val) return null;
                    const entry = val as AtAGlanceEntry;
                    const label = entry.category || titleCase(key);
                    // Skip lifespan here if already shown from range
                    if (/lifespan/i.test(label) && lifespanText) return null;
                    return (
                      <div key={key} className="rounded-xl border p-3 bg-muted/30">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
                        <div className="mt-1.5 font-medium capitalize">{entry.description || "—"}</div>
                        {typeof entry.score === "number" && (
                          <div className="text-xs text-muted-foreground">Score: {entry.score}/5</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Scorecard */}
              {scorecard && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Scorecard</div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {Object.entries(scorecard).map(([k, v]) => (
                      <div key={k} className="rounded-xl border p-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">{titleCase(k)}</div>
                        <div className="mt-1.5 font-medium">
                          {Array.isArray(v) ? (v as unknown[]).join(", ") : String(v)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Description (JSON-LD) */}
              {descriptionLd && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-2">Description</div>
                  <p className="text-sm leading-6 whitespace-pre-wrap">{descriptionLd}</p>
                </div>
              )}

              {/* Key details (rich sections) */}
              {!!keyDetails && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Key details</div>
                  <div className="grid gap-3">
                    {Object.entries(keyDetails).map(([k, v]) => (
                      <details key={k} className="rounded-xl border p-3 group">
                        <summary className="cursor-pointer list-none flex items-center justify-between">
                          <span className="text-sm font-medium capitalize pr-3">{titleCase(k)}</span>
                          <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                        </summary>
                        <div className="mt-2 text-sm whitespace-pre-wrap leading-6">{String(v || "")}</div>
                      </details>
                    ))}
                  </div>
                </div>
              )}

              {/* Health issues (detailed list) */}
              {Array.isArray(healthIssueDetails) && healthIssueDetails.length > 0 && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-2">Health issues</div>
                  <div className="grid gap-2">
                    {healthIssueDetails.map((h, i) => (
                      <details key={i} className="rounded-xl border p-3 group">
                        <summary className="cursor-pointer list-none flex items-center justify-between">
                          <span className="text-sm font-medium pr-3">{h.title || `Issue ${i + 1}`}</span>
                          <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                        </summary>
                        <div className="mt-2 text-sm whitespace-pre-wrap leading-6">{h.text}</div>
                      </details>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* All breeds table */}
      <section className="rounded-2xl border bg-background p-5">
        <h2 className="text-lg font-medium">All breeds</h2>
        <div className="mt-4 overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2 text-left">Name</th>
                <th className="p-2 text-left">Lifespan</th>
                <th className="p-2 text-left">Size</th>
                <th className="p-2 text-left">Energy</th>
                <th className="p-2 text-left">Grooming</th>
                <th className="p-2 text-left">Training</th>
                <th className="p-2 text-left">Barking</th>
                <th className="p-2 text-left">Images</th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => {
                const fields = (b.fields || {}) as Record<string, unknown>;
                const glance = (fields["at_a_glance"] as Record<string, AtAGlanceEntry> | undefined) || undefined;
                const range = (fields["lifespan_years_range"] as [number, number] | undefined) || undefined;
                const life = Array.isArray(range) && range.length === 2
                  ? `${range[0]}–${range[1]} years`
                  : (glance?.["lifespan"]?.description || "—");
                const size = glance?.["size"]?.description || "—";
                const energy = glance?.["energy_level"]?.description || "—";
                const grooming = glance?.["grooming"]?.description || "—";
                const training = glance?.["training"]?.description || "—";
                const barking = glance?.["barking"]?.description || "—";
                return (
                  <tr key={b.url} className="border-b align-top">
                    <td className="p-2 whitespace-nowrap">
                      <div className="font-medium">{b.original_name}</div>
                      <div className="text-muted-foreground truncate max-w-[320px]">
                        <a href={b.url} target="_blank" rel="noreferrer" className="hover:underline">
                          {b.url}
                        </a>
                      </div>
                    </td>
                    <td className="p-2">{life}</td>
                    <td className="p-2">{size}</td>
                    <td className="p-2 capitalize">{energy}</td>
                    <td className="p-2">{grooming}</td>
                    <td className="p-2">{training}</td>
                    <td className="p-2">{barking}</td>
                    <td className="p-2">{Array.isArray(b.images) ? b.images.length : 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}


