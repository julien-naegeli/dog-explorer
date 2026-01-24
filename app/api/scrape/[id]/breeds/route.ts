import { NextResponse } from "next/server";
import { readSources, readProgress, writeProgress } from "@/lib/scrape/store";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // Read sources and progress in parallel
  const [sources, progress] = await Promise.all([
    readSources(),
    readProgress()
  ]);
  
  const source = sources.find((s) => s.id === id);
  if (!source) return NextResponse.json({ error: "Unknown source" }, { status: 404 });
  const entries = progress[id]?.breeds ?? [];

  // Stub: mark all as scraped to simulate completion.
  for (const entry of entries) {
    entry.scraped = true;
  }
  progress[id] = { id, breeds: entries };
  await writeProgress(progress);

  return NextResponse.json({ ok: true, scraped: entries.length });
}


