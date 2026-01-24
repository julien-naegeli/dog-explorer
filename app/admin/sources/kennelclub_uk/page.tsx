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

async function readAllRaw(): Promise<RawBreed[]> {
  const p = path.join(process.cwd(), "data", "raw", "kennelclub_uk.jsonl");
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

export default async function KennelClubUkSourcePage() {
  const items = await readAllRaw();
  const count = items.length;
  const sample =
    items.find((i) => i.original_name.toLowerCase() === "beagle") || items[0] || null;
  const sampleFields: Record<string, unknown> = (sample?.fields as Record<string, unknown>) || {};
  
  // Convenience aliases
  const f = sampleFields;
  const images = Array.isArray(sample?.images) ? (sample?.images as string[]) : [];
  const colors = (f["colors"] as string[] | undefined) || undefined;
  const breedStandard = (f["breed_standard"] as Record<string, unknown> | undefined) || undefined;
  
  const basics = {
    group: (f["group"] as string | undefined) || undefined,
    size: (f["Size"] as string | undefined) || undefined,
    exercise: (f["Exercise"] as string | undefined) || undefined,
    grooming: (f["Grooming"] as string | undefined) || undefined,
    coatLength: (f["Coat length"] as string | undefined) || undefined,
    sheds: (f["Sheds"] as string | undefined) || undefined,
    lifespan: (f["Lifespan"] as string | undefined) || undefined,
    vulnerableBreed: (f["Vulnerable native breed"] as string | undefined) || undefined,
    townOrCountry: (f["Town or country"] as string | undefined) || undefined,
    sizeOfHome: (f["Size of home"] as string | undefined) || undefined,
    sizeOfGarden: (f["Size of garden"] as string | undefined) || undefined,
  };
  
  const about = (f["about"] as string | undefined) || undefined;
  const breedTagline = (f["breed_tagline"] as string | undefined) || undefined;
  const breedCategory = (f["breed_category"] as string | undefined) || undefined;

  return (
    <main className="container mx-auto px-6 py-10 space-y-8">
      {/* Header card */}
      <section className="rounded-2xl border bg-background p-5 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://www.thekennelclub.org.uk/favicon.ico"
          alt="The Kennel Club logo"
          width={32}
          height={32}
          className="rounded"
        />
        <div className="flex-1">
          <h1 className="text-xl font-semibold">The Kennel Club</h1>
          <a href="https://www.thekennelclub.org.uk/search/breeds-a-to-z/" target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">
            thekennelclub.org.uk/search/breeds-a-to-z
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
                {breedTagline && (
                  <div className="text-sm text-muted-foreground italic mb-2">{breedTagline}</div>
                )}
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

              {/* Quick tags */}
              <div className="flex flex-wrap gap-2">
                {basics.group && <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{basics.group}</span>}
                {breedCategory && <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{breedCategory}</span>}
                {basics.size && <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{basics.size}</span>}
                {basics.townOrCountry && (
                  <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{basics.townOrCountry}</span>
                )}
                {basics.vulnerableBreed === "Yes" && (
                  <span className="rounded-full border bg-amber-100 text-amber-800 px-2.5 py-1 text-xs">Vulnerable Breed</span>
                )}
              </div>

              {/* Color swatches */}
              {colors && colors.length > 0 && (
                <div className="rounded-xl border p-3">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Colors</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {colors.map((c, i) => (
                      <span key={i} className="rounded-full bg-muted/60 border px-2 py-0.5 text-xs">{c}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Living requirements */}
              <div className="rounded-2xl border p-4">
                <div className="text-sm font-medium mb-3">Living requirements</div>
                <div className="grid gap-3">
                  {basics.sizeOfHome && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Home size</div>
                      <div className="mt-1.5 font-medium">{basics.sizeOfHome}</div>
                    </div>
                  )}
                  {basics.sizeOfGarden && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Garden size</div>
                      <div className="mt-1.5 font-medium">{basics.sizeOfGarden}</div>
                    </div>
                  )}
                  {basics.townOrCountry && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Location</div>
                      <div className="mt-1.5 font-medium">{basics.townOrCountry}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: details */}
            <div className="lg:col-span-8 grid gap-6">
              {/* At a glance */}
              <div className="rounded-2xl border p-4">
                <div className="text-sm font-medium mb-3">At a glance</div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {basics.size && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Size</div>
                      <div className="mt-1.5 font-medium">{basics.size}</div>
                    </div>
                  )}
                  {basics.exercise && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Exercise needs</div>
                      <div className="mt-1.5 font-medium">{basics.exercise}</div>
                    </div>
                  )}
                  {basics.grooming && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Grooming</div>
                      <div className="mt-1.5 font-medium">{basics.grooming}</div>
                    </div>
                  )}
                  {basics.coatLength && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Coat length</div>
                      <div className="mt-1.5 font-medium">{basics.coatLength}</div>
                    </div>
                  )}
                  {basics.sheds && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Sheds</div>
                      <div className="mt-1.5 font-medium">{basics.sheds}</div>
                    </div>
                  )}
                  {basics.lifespan && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Lifespan</div>
                      <div className="mt-1.5 font-medium">{basics.lifespan}</div>
                    </div>
                  )}
                  {basics.group && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Group</div>
                      <div className="mt-1.5 font-medium">{basics.group}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* About */}
              {about && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">About</div>
                  <p className="text-sm leading-6 whitespace-pre-wrap">{about}</p>
                </div>
              )}

              {/* Breed standard */}
              {breedStandard && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Breed standard</div>
                  <div className="grid gap-3">
                    {Object.entries(breedStandard)
                      .filter(([k, v]) => v && String(v).trim())
                      .map(([k, v]) => (
                        <details key={k} className="rounded-xl border p-3 group">
                          <summary className="cursor-pointer list-none flex items-center justify-between">
                            <span className="text-sm font-medium capitalize pr-3">{k.replace(/_/g, ' ')}</span>
                            <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                          </summary>
                          <div className="mt-2 text-sm leading-6 whitespace-pre-wrap">{String(v)}</div>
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
                <th className="p-2 text-left">Group</th>
                <th className="p-2 text-left">Size</th>
                <th className="p-2 text-left">Exercise</th>
                <th className="p-2 text-left">Grooming</th>
                <th className="p-2 text-left">Lifespan</th>
                <th className="p-2 text-left">Coat</th>
                <th className="p-2 text-left">Images</th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => {
                const fields = b.fields || {};
                const group = (fields["group"] as string) || "—";
                const size = (fields["Size"] as string) || "—";
                const exercise = (fields["Exercise"] as string) || "—";
                const grooming = (fields["Grooming"] as string) || "—";
                const lifespan = (fields["Lifespan"] as string) || "—";
                const coatLength = (fields["Coat length"] as string) || "—";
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
                    <td className="p-2">{group}</td>
                    <td className="p-2">{size}</td>
                    <td className="p-2">{exercise}</td>
                    <td className="p-2">{grooming}</td>
                    <td className="p-2">{lifespan}</td>
                    <td className="p-2">{coatLength}</td>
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
