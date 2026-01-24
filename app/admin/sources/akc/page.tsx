/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// Pre-existing type issues in admin page - not part of breed detail redesign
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
  const p = path.join(process.cwd(), "data", "raw", "akc.jsonl");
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

export default async function AkcSourcePage() {
  const items = await readAllRaw();
  const count = items.length;
  const sample =
    items.find((i) => i.original_name.toLowerCase() === "bernese mountain dog") || items[0] || null;
  const sampleFields: Record<string, unknown> = (sample?.fields as Record<string, unknown>) || {};
  
  // Convenience aliases for AKC-specific data structure
  const f = sampleFields;
  const images = Array.isArray(sample?.images) ? (sample?.images as string[]) : [];
  const keyDetails = (f["key details"] as Record<string, unknown> | undefined) || {};
  const healthSections = (f["health_sections"] as Record<string, unknown> | undefined) || {};
  const traits = (f["traits_all"] as Array<Record<string, unknown>> | undefined) || [];
  const relatedBreeds = (f["related_breeds"] as Array<Record<string, unknown>> | undefined) || [];
  const group = (f["group"] as string | undefined) || undefined;
  const aboutBreed = (f["about the breed"] as string | undefined) || undefined;
  
  // Extract trait scores for display
  const getTraitScore = (id: string) => {
    const trait = traits.find(t => t.id === id);
    return trait?.score as number | undefined;
  };
  
  const getTraitSelected = (id: string): string[] | undefined => {
    const trait = traits.find(t => t.id === id);
    const selected = trait?.selected;
    if (Array.isArray(selected)) {
      return selected.map(s => String(s));
    }
    return undefined;
  };

  // Organize traits by category
  const personalityTraits = [
    { id: "affectionate_with_family", label: "Affectionate with Family", score: getTraitScore("affectionate_with_family") },
    { id: "good_with_young_children", label: "Good with Young Children", score: getTraitScore("good_with_young_children") },
    { id: "good_with_other_dogs", label: "Good with Other Dogs", score: getTraitScore("good_with_other_dogs") },
    { id: "openness_to_strangers", label: "Openness to Strangers", score: getTraitScore("openness_to_strangers") },
    { id: "playfulness_level", label: "Playfulness Level", score: getTraitScore("playfulness_level") },
    { id: "watchdog_protective_nature", label: "Watchdog/Protective Nature", score: getTraitScore("watchdog_protective_nature") },
  ];

  const physicalTraits = [
    { id: "shedding_level", label: "Shedding Level", score: getTraitScore("shedding_level") },
    { id: "drooling_level", label: "Drooling Level", score: getTraitScore("drooling_level") },
    { id: "coat_grooming_frequency", label: "Grooming Frequency", score: getTraitScore("coat_grooming_frequency") },
    { id: "coat_type", label: "Coat Type", selected: getTraitSelected("coat_type") },
    { id: "coat_length", label: "Coat Length", selected: getTraitSelected("coat_length") },
  ];

  const behaviorTraits = [
    { id: "adaptability_level", label: "Adaptability Level", score: getTraitScore("adaptability_level") },
    { id: "trainability_level", label: "Trainability Level", score: getTraitScore("trainability_level") },
    { id: "energy_level", label: "Energy Level", score: getTraitScore("energy_level") },
    { id: "barking_level", label: "Barking Level", score: getTraitScore("barking_level") },
    { id: "mental_stimulation_needs", label: "Mental Stimulation Needs", score: getTraitScore("mental_stimulation_needs") },
  ];

  return (
    <main className="container mx-auto px-6 py-10 space-y-8">
      {/* Header card */}
      <section className="rounded-2xl border bg-background p-5 flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://www.akc.org/favicon.ico"
          alt="AKC logo"
          width={32}
          height={32}
          className="rounded"
        />
        <div className="flex-1">
          <h1 className="text-xl font-semibold">American Kennel Club</h1>
          <a href="https://www.akc.org/dog-breeds/" target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">
            akc.org/dog-breeds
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
            {/* Left: gallery + quick info */}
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

              <div className="flex flex-wrap gap-2">
                {typeof group === 'string' ? <span className="rounded-full border bg-blue-50 border-blue-200 px-2.5 py-1 text-xs font-medium text-blue-700">{group}</span> : null}
                {(getTraitSelected("coat_type") ?? []).map((type: string, i: number) => (
                  <span key={i} className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{type} Coat</span>
                ))}
                {(getTraitSelected("coat_length") ?? []).map((length: string, i: number) => (
                  <span key={i} className="rounded-full border bg-muted/40 px-2.5 py-1 text-xs">{length} Length</span>
                ))}
              </div>

              {/* Health testing */}
              {healthSections["recommended_tests"] && Array.isArray(healthSections["recommended_tests"]) && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Recommended Health Tests</div>
                  <div className="flex flex-wrap gap-2">
                    {(healthSections["recommended_tests"] as string[]).map((test, i) => (
                      <span key={i} className="rounded-full border px-2.5 py-1 text-xs bg-green-50 border-green-200 text-green-700">{test}</span>
                    ))}
                  </div>
                  {healthSections["parent_club_health_statement_link"] && (
                    <div className="mt-3">
                      <a 
                        href={healthSections["parent_club_health_statement_link"] as string}
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-xs text-blue-600 hover:underline"
                      >
                        View Parent Club Health Statement
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Related breeds */}
              {relatedBreeds.length > 0 && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Related breeds</div>
                  <div className="space-y-3">
                    {relatedBreeds.map((breed, i) => (
                      <div key={i} className="flex items-center gap-3">
                        {breed.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img 
                            src={breed.image as string} 
                            alt={breed.name as string}
                            className="w-12 h-12 object-cover rounded-lg border"
                          />
                        )}
                        <div className="flex-1">
                          <a 
                            href={breed.url as string}
                            target="_blank" 
                            rel="noreferrer"
                            className="text-sm font-medium hover:underline"
                          >
                            {breed.name as string}
                          </a>
                          {breed.temperament && (
                            <div className="text-xs text-muted-foreground capitalize">{breed.temperament as string}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: details */}
            <div className="lg:col-span-8 grid gap-6">
              {/* Personality traits */}
              <div className="rounded-2xl border p-4">
                <div className="text-sm font-medium mb-3">Personality & Behavior</div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {personalityTraits.map((trait) => (
                    trait.score !== undefined && (
                      <div key={trait.id} className="rounded-xl border p-3 bg-muted/30">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">{trait.label}</div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1">
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${(trait.score / 5) * 100}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm font-medium">{trait.score}/5</span>
                        </div>
                      </div>
                    )
                  ))}
                </div>
              </div>

              {/* Physical traits */}
              <div className="rounded-2xl border p-4">
                <div className="text-sm font-medium mb-3">Physical Characteristics</div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {physicalTraits.map((trait) => (
                    <div key={trait.id}>
                      {trait.score !== undefined && (
                        <div className="rounded-xl border p-3 bg-muted/30">
                          <div className="text-xs uppercase tracking-wide text-muted-foreground">{trait.label}</div>
                          <div className="mt-1.5 flex items-center gap-2">
                            <div className="flex-1">
                              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-green-500 rounded-full"
                                  style={{ width: `${(trait.score / 5) * 100}%` }}
                                />
                              </div>
                            </div>
                            <span className="text-sm font-medium">{trait.score}/5</span>
                          </div>
                        </div>
                      )}
                      {trait.selected && trait.selected.length > 0 && (
                        <div className="rounded-xl border p-3 bg-muted/30">
                          <div className="text-xs uppercase tracking-wide text-muted-foreground">{trait.label}</div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {trait.selected.map((item, i) => (
                              <span key={i} className="rounded-full bg-muted border px-2 py-0.5 text-xs">{item}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Behavior & training traits */}
              <div className="rounded-2xl border p-4">
                <div className="text-sm font-medium mb-3">Training & Activity</div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {behaviorTraits.map((trait) => (
                    trait.score !== undefined && (
                      <div key={trait.id} className="rounded-xl border p-3 bg-muted/30">
                        <div className="text-xs uppercase tracking-wide text-muted-foreground">{trait.label}</div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1">
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-purple-500 rounded-full"
                                style={{ width: `${(trait.score / 5) * 100}%` }}
                              />
                            </div>
                          </div>
                          <span className="text-sm font-medium">{trait.score}/5</span>
                        </div>
                      </div>
                    )
                  ))}
                </div>
              </div>

              {/* Key details sections */}
              {Object.keys(keyDetails).length > 0 && (
                <div className="rounded-2xl border p-4">
                  <div className="text-sm font-medium mb-3">Care Details</div>
                  <div className="grid gap-3">
                    {Object.entries(keyDetails).map(([k, v]) => (
                      <details key={k} className="rounded-xl border p-3 group" open={k === "health"}>
                        <summary className="cursor-pointer list-none flex items-center justify-between">
                          <span className="text-sm font-medium capitalize pr-3">{k}</span>
                          <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                        </summary>
                        <div className="mt-2 text-sm leading-6 whitespace-pre-wrap">{String(v || "")}</div>
                      </details>
                    ))}
                  </div>
                </div>
              )}

              {/* About the breed */}
              {aboutBreed && (
                <details className="rounded-2xl border p-4 group" open>
                  <summary className="cursor-pointer list-none flex items-center justify-between">
                    <span className="text-sm font-medium">About the breed</span>
                    <span className="text-xs text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <p className="mt-2 text-sm leading-6 whitespace-pre-wrap">{aboutBreed}</p>
                </details>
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
                <th className="p-2 text-left">Affection</th>
                <th className="p-2 text-left">Energy</th>
                <th className="p-2 text-left">Trainability</th>
                <th className="p-2 text-left">Shedding</th>
                <th className="p-2 text-left">Health Tests</th>
                <th className="p-2 text-left">Images</th>
              </tr>
            </thead>
            <tbody>
              {items.map((b) => {
                const fields = b.fields || {};
                const traits = (fields["traits_all"] as Array<Record<string, unknown>> | undefined) || [];
                const healthSections = (fields["health_sections"] as Record<string, unknown> | undefined) || {};
                const recommendedTests = (healthSections["recommended_tests"] as string[] | undefined) || [];
                
                const getScore = (id: string) => {
                  const trait = traits.find(t => t.id === id);
                  return trait?.score as number | undefined;
                };
                
                const affection = getScore("affectionate_with_family");
                const energy = getScore("energy_level");
                const trainability = getScore("trainability_level");
                const shedding = getScore("shedding_level");
                const group = (fields["group"] as string) || "—";
                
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
                    <td className="p-2">{affection ? `${affection}/5` : "—"}</td>
                    <td className="p-2">{energy ? `${energy}/5` : "—"}</td>
                    <td className="p-2">{trainability ? `${trainability}/5` : "—"}</td>
                    <td className="p-2">{shedding ? `${shedding}/5` : "—"}</td>
                    <td className="p-2">{recommendedTests.length}</td>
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
