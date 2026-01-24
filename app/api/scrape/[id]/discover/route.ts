import { NextResponse } from "next/server";
import { readSources, readProgress, writeProgress } from "@/lib/scrape/store";
import type { SourceBreedEntry } from "@/data/scrape-schema";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // Read sources and progress in parallel
  const [sources, progress] = await Promise.all([
    readSources(),
    readProgress()
  ]);
  
  const source = sources.find((s) => s.id === id);
  if (!source) return NextResponse.json({ error: "Unknown source" }, { status: 404 });

  // Stub discovery: in real code, crawl directory and detect fields present per breed.
  const discovered: SourceBreedEntry[] = (progress[id]?.breeds ?? []).map((b) => ({ ...b, scraped: false }));

  progress[id] = { id, breeds: discovered };
  await writeProgress(progress);

  return NextResponse.json({ ok: true, discovered: discovered.length });
}


