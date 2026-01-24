import fs from "node:fs/promises";
import path from "node:path";
import sourcesJson from "@/data/scrape/sources.json";
import progressJson from "@/data/scrape/progress.json";
import { SourcesArraySchema, ProgressMapSchema, type SourceProgress } from "@/data/scrape-schema";

const ROOT = path.resolve(process.cwd());
const DATA_DIR = path.join(ROOT, "data");
const SCRAPE_DIR = path.join(DATA_DIR, "scrape");

export async function readSources() {
  return SourcesArraySchema.parse(sourcesJson);
}

export async function readProgress() {
  return ProgressMapSchema.parse(progressJson);
}

export async function writeProgress(progress: Record<string, SourceProgress>) {
  const target = path.join(SCRAPE_DIR, "progress.json");
  await fs.mkdir(SCRAPE_DIR, { recursive: true });
  await fs.writeFile(target, JSON.stringify(progress, null, 2));
}


