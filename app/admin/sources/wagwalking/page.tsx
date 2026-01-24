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
  const p = path.join(process.cwd(), "data", "raw", "wagwalking.jsonl");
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

// no-op

export default async function WagwalkingSourcePage() {
  const items = await readAllRaw();
  const count = items.length;
  const sample =
    items.find((i) => i.original_name.toLowerCase() === "bernese mountain dog") || items[0] || null;
  const sampleFields: Record<string, unknown> = (sample?.fields as Record<string, unknown>) || {};
  const hasSimilarMaintenance = Array.isArray(sampleFields["similar maintenance breeds"] as unknown);
  const hasSimilarlySized = Array.isArray(sampleFields["similarly sized breeds"] as unknown);
  const keyDetails = (sampleFields["key details"] as Record<string, unknown> | undefined) || undefined;

  // Convenience aliases
  const f = sampleFields;
  const images = Array.isArray(sample?.images) ? (sample?.images as string[]) : [];
  const colors = {
    coat: (f["coat colors"] as string[] | undefined) || undefined,
    eye: (f["eye colors"] as string[] | undefined) || undefined,
    nose: (f["nose colors"] as string[] | undefined) || undefined,
  };
  const grooming = {
    brushes: (f["brushes"] as string[] | undefined) || undefined,
    frequency: (f["brushing frequency"] as string | undefined) || undefined,
    coatLength: (f["coat length"] as string | undefined) || undefined,
    coatDensity: (f["coat density"] as string | undefined) || undefined,
    coatTexture: (f["coat texture"] as string | undefined) || undefined,
  };
  const activity = {
    level: (f["activity level"] as string | undefined) || undefined,
    walkMilesPerWeek: (f["rec walk mileage per week"] as string | undefined) || undefined,
    minutesPerDay: (f["minutes of activity per day"] as string | undefined) || undefined,
  };
  const measurements = {
    weightRange: (f["weight range"] as string | undefined) || undefined,
    heightRange: (f["height range"] as string | undefined) || (f["height"] as string | undefined) || undefined,
    lifespan: (f["lifespan"] as string | undefined) || (f["life expectancy"] as string | undefined) || undefined,
    weight: (f["weight"] as string | undefined) || undefined,
    height: (f["height"] as string | undefined) || undefined,
  };
  const provenance = {
    origin: (f["origin regions"] as string | undefined) || undefined,
    purpose: (f["purpose"] as string | undefined) || undefined,
    dateOfOrigin: (f["date of origin"] as string | undefined) || undefined,
    ancestry: (f["ancestry"] as string | undefined) || undefined,
  };
  const names = {
    altName: (f["name_ld"] as string | undefined) || undefined,
  };
  const food = (f["food"] as { cups_per_day?: string; daily_cost?: string; monthly_cost?: string } | undefined) || undefined;
  const foodConsumption = (f["food consumption"] as string | undefined) || undefined;
  const health = (f["health risks"] as Record<string, string> | undefined) || undefined;
  const topBreeders = (f["top_breeders"] as Array<{ name: string; location?: string }> | undefined) || undefined;
  const averageSize = (f["average size"] as
    | { male?: { height?: string; weight?: string }; female?: { height?: string; weight?: string } }
    | undefined) || undefined;
  const growthByMonth = (f["growth_by_month"] as
    | Array<{ age: string; male?: { height?: string; weight?: string }; female?: { height?: string; weight?: string } }>
    | undefined) || undefined;

  // keyOrder removed; fields are now grouped in curated sections

  return (
    <main className="container mx-auto px-6 py-10 space-y-8">
      {/* Header card */}
      <section className="rounded-2xl border bg-background p-5 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://wagwalking.com/favicon.ico"
          alt="WagWalking logo"
          width={32}
          height={32}
          className="rounded"
        />
        <div className="flex-1">
          <h1 className="text-xl font-semibold">WagWalking</h1>
          <a href="https://wagwalking.com/breed" target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">
            wagwalking.com/breed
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

              {/* Provenance / tags */}
              <div className="flex flex-wrap gap-2">
                {provenance.origin && <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{provenance.origin}</span>}
                {provenance.purpose && (
                  provenance.purpose.split(",").map((p, i) => (
                    <span key={i} className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{p.trim()}</span>
                  ))
                )}
                {provenance.dateOfOrigin && (
                  <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{provenance.dateOfOrigin}</span>
                )}
                {provenance.ancestry && (
                  <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{provenance.ancestry}</span>
                )}
                {names.altName && (
                  <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">AKA: {names.altName}</span>
                )}
                {foodConsumption && (
                  <span className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">Food: {foodConsumption}</span>
                )}
              </div>

              {/* Color swatches */}
              {(colors.coat || colors.eye || colors.nose) && (
                <div className="rounded-xl border p-3">
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Colors</div>
                  <div className="mt-2 grid gap-2">
                    {colors.coat && colors.coat.length > 0 && (
                      <div className="flex flex-wrap gap-1.5"><span className="text-xs text-muted-foreground mr-1">Coat:</span>{colors.coat.map((c, i) => (
                        <span key={i} className="rounded-full bg-muted/60 border px-2 py-0.5 text-xs">{c}</span>
                      ))}</div>
                    )}
                    {colors.eye && colors.eye.length > 0 && (
                      <div className="flex flex-wrap gap-1.5"><span className="text-xs text-muted-foreground mr-1">Eyes:</span>{colors.eye.map((c, i) => (
                        <span key={i} className="rounded-full bg-muted/60 border px-2 py-0.5 text-xs">{c}</span>
                      ))}</div>
                    )}
                    {colors.nose && colors.nose.length > 0 && (
                      <div className="flex flex-wrap gap-1.5"><span className="text-xs text-muted-foreground mr-1">Nose:</span>{colors.nose.map((c, i) => (
                        <span key={i} className="rounded-full bg-muted/60 border px-2 py-0.5 text-xs">{c}</span>
                      ))}</div>
                    )}
                  </div>
                </div>
              )}

              {/* Grooming tools */}
              {grooming.brushes && grooming.brushes.length > 0 && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-2">Grooming tools</div>
                  <div className="flex flex-wrap gap-2">
                    {grooming.brushes.map((b, i) => (
                      <span key={i} className="rounded-full border px-2.5 py-1 text-xs bg-muted/40">{b}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Food */}
              {(food || foodConsumption) && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Food</div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {food?.cups_per_day && (
                      <div className="rounded-xl border p-3 bg-muted/30">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">Cups / day</div>
                        <div className="mt-1.5 font-medium">{food.cups_per_day}</div>
                      </div>
                    )}
                    {food?.daily_cost && (
                      <div className="rounded-xl border p-3 bg-muted/30">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">Daily cost</div>
                        <div className="mt-1.5 font-medium">{food.daily_cost}</div>
                      </div>
                    )}
                    {food?.monthly_cost && (
                      <div className="rounded-xl border p-3 bg-muted/30">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">Monthly cost</div>
                        <div className="mt-1.5 font-medium">{food.monthly_cost}</div>
                      </div>
                    )}
                    {!food?.cups_per_day && foodConsumption && (
                      <div className="rounded-xl border p-3 bg-muted/30">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">Cups / day</div>
                        <div className="mt-1.5 font-medium">{foodConsumption}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Average size */}
              {averageSize && (averageSize.male || averageSize.female) && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Average size</div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {averageSize.male && (
                      <div className="rounded-xl border p-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Male</div>
                        <div className="text-sm">Height: <span className="font-medium">{averageSize.male.height || "—"}</span></div>
                        <div className="text-sm">Weight: <span className="font-medium">{averageSize.male.weight || "—"}</span></div>
                      </div>
                    )}
                    {averageSize.female && (
                      <div className="rounded-xl border p-3">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Female</div>
                        <div className="text-sm">Height: <span className="font-medium">{averageSize.female.height || "—"}</span></div>
                        <div className="text-sm">Weight: <span className="font-medium">{averageSize.female.weight || "—"}</span></div>
                      </div>
                    )}
                  </div>
                </div>
              )}


              {/* Similar lists */}
              {Boolean(hasSimilarMaintenance || hasSimilarlySized) && (
                <div className="grid gap-4">
                  {hasSimilarMaintenance && (
                    <div className="rounded-2xl border p-4">
                      <div className="text-sm font-medium mb-2">Similar maintenance</div>
                      <div className="flex flex-wrap gap-2">
                        {(sampleFields["similar maintenance breeds"] as Array<{ name: string; similarity?: number }>).map((s, i) => (
                          <span key={i} className="inline-flex items-center gap-1 rounded-full border bg-muted/40 px-2.5 py-1 text-xs">
                            <span>{s.name}</span>
                            {typeof s.similarity === "number" && <span className="text-muted-foreground">{s.similarity}%</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {hasSimilarlySized && (
                    <div className="rounded-2xl border p-4">
                      <div className="text-sm font-medium mb-2">Similarly sized</div>
                      <div className="flex flex-wrap gap-2">
                        {(sampleFields["similarly sized breeds"] as Array<{ name: string; similarity?: number }>).map((s, i) => (
                          <span key={i} className="inline-flex items-center gap-1 rounded-full border bg-muted/40 px-2.5 py-1 text-xs">
                            <span>{s.name}</span>
                            {typeof s.similarity === "number" && <span className="text-muted-foreground">{s.similarity}%</span>}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: details */}
            <div className="lg:col-span-8 grid gap-6">
              {/* At a glance */}
              <div className="rounded-2xl border p-4">
                <div className="text-sm font-medium mb-3">At a glance</div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {measurements.weightRange && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Weight range</div>
                      <div className="mt-1.5 font-medium">{measurements.weightRange}</div>
                    </div>
                  )}
                  {measurements.heightRange && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Height range</div>
                      <div className="mt-1.5 font-medium">{measurements.heightRange}</div>
                    </div>
                  )}
                  {measurements.lifespan && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Lifespan</div>
                      <div className="mt-1.5 font-medium">{measurements.lifespan}</div>
                    </div>
                  )}
                  {activity.level && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Activity level</div>
                      <div className="mt-1.5 font-medium capitalize">{activity.level}</div>
                    </div>
                  )}
                  {(grooming.coatLength || grooming.coatDensity || grooming.coatTexture) && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Coat</div>
                      <div className="mt-1.5 font-medium">
                        {[grooming.coatLength, grooming.coatDensity, grooming.coatTexture].filter(Boolean).join(", ")}
                      </div>
                    </div>
                  )}
                  {grooming.frequency && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Brushing</div>
                      <div className="mt-1.5 font-medium capitalize">{grooming.frequency}</div>
                    </div>
                  )}
                  {activity.walkMilesPerWeek && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Walk per week</div>
                      <div className="mt-1.5 font-medium">{activity.walkMilesPerWeek}</div>
                    </div>
                  )}
                  {activity.minutesPerDay && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Activity per day</div>
                      <div className="mt-1.5 font-medium">{activity.minutesPerDay}</div>
                    </div>
                  )}
                  {measurements.weight && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Weight</div>
                      <div className="mt-1.5 font-medium">{measurements.weight}</div>
                    </div>
                  )}
                  {measurements.height && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Height</div>
                      <div className="mt-1.5 font-medium">{measurements.height}</div>
                    </div>
                  )}
                  {(f["up"] as string | undefined) && (
                    <div className="rounded-xl border p-3 bg-muted/30">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Other</div>
                      <div className="mt-1.5 font-medium">{String(f["up"])}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Sections relocated to left column: Grooming tools, Food, Average size */}

              {/* Growth by month */}
              {Array.isArray(growthByMonth) && growthByMonth.length > 0 && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Growth by month</div>
                  <div className="overflow-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="p-2 text-left">Age</th>
                          <th className="p-2 text-left">Male Height</th>
                          <th className="p-2 text-left">Male Weight</th>
                          <th className="p-2 text-left">Female Height</th>
                          <th className="p-2 text-left">Female Weight</th>
                        </tr>
                      </thead>
                      <tbody>
                        {growthByMonth.map((row, i) => (
                          <tr key={i} className="border-b">
                            <td className="p-2 whitespace-nowrap">{row.age}</td>
                            <td className="p-2">{row.male?.height || "—"}</td>
                            <td className="p-2">{row.male?.weight || "—"}</td>
                            <td className="p-2">{row.female?.height || "—"}</td>
                            <td className="p-2">{row.female?.weight || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Sections relocated to left column: Grooming, Food, Average size, Similar lists */}

              {/* Health risks */}
              {health && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Health risks</div>
                  {typeof health["overview"] === "string" && (
                    <p className="text-sm leading-6 text-muted-foreground mb-3 whitespace-pre-wrap">{health["overview"]}</p>
                  )}
                  <div className="grid gap-3">
                    {Object.entries(health)
                      .filter(([k]) => k !== "overview")
                      .map(([k, v]) => (
                        <details key={k} className="rounded-xl border p-3 group">
                          <summary className="cursor-pointer list-none flex items-center justify-between">
                            <span className="text-sm font-medium capitalize pr-3">{k}</span>
                            <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                          </summary>
                          <div className="mt-2 text-sm leading-6 whitespace-pre-wrap">{v}</div>
                        </details>
                      ))}
                  </div>
                </div>
              )}

              {/* Top breeders */}
              {topBreeders && topBreeders.length > 0 && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-2">Top breeders</div>
                  <ul className="grid sm:grid-cols-2 gap-2">
                    {topBreeders.map((b, i) => (
                      <li key={i} className="rounded-xl border p-3">
                        <div className="text-sm font-medium">{b.name}</div>
                        {b.location && <div className="text-xs text-muted-foreground">{b.location}</div>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Overview */}
              {typeof f["breed overview"] === "string" && (
                <details className="rounded-2xl border p-4 group" open>
                  <summary className="cursor-pointer list-none flex items-center justify-between">
                    <span className="text-sm font-medium">Breed overview</span>
                    <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <p className="mt-2 text-sm leading-6 whitespace-pre-wrap">{String(f["breed overview"])}</p>
                </details>
              )}

              {/* Key details */}
              {!!keyDetails && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Key details</div>
                  <div className="grid gap-3">
                    {Object.entries(keyDetails).map(([k, v]) => (
                      <details key={k} className="rounded-xl border p-3 group">
                        <summary className="cursor-pointer list-none flex items-center justify-between">
                          <span className="text-sm font-medium capitalize pr-3">{k}</span>
                          <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                        </summary>
                        <div className="mt-2 text-sm whitespace-pre-wrap leading-6">{String(v || "")}</div>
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
                <th className="p-2 text-left">Mix</th>
                <th className="p-2 text-left">Weight</th>
                <th className="p-2 text-left">Height</th>
                <th className="p-2 text-left">Lifespan</th>
                <th className="p-2 text-left">Activity</th>
                <th className="p-2 text-left">Coat</th>
                <th className="p-2 text-left">Images</th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => {
                const fields = b.fields || {};
                type Parent = { name: string; image?: string; role?: 'primary'|'secondary' };
                const mix = Array.isArray(fields["mix_of"]) ? (fields["mix_of"] as Parent[]).map((p) => p.name).join(" + ") : "—";
                const weight = (fields["weight range"] as string) || "—";
                const height = (fields["height range"] as string) || (fields["height"] as string) || "—";
                const life = (fields["lifespan"] as string) || (fields["life expectancy"] as string) || "—";
                const activity = (fields["activity level"] as string) || "—";
                const coat = [fields["coat length"], fields["coat density"], fields["coat texture"]]
                  .filter(Boolean)
                  .map(String)
                  .join(", ");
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
                    <td className="p-2">{mix}</td>
                    <td className="p-2">{weight}</td>
                    <td className="p-2">{height}</td>
                    <td className="p-2">{life}</td>
                    <td className="p-2 capitalize">{activity}</td>
                    <td className="p-2">{coat || "—"}</td>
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


