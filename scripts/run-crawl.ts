/* Entry runner for crawlAll driven via npm scripts (CLI args, not env). */
import { crawlAll } from './crawl';

function parseArgs(argv: string[]) {
  const args = argv.slice(2);
  const out: { source?: string; breeds?: string[]; concurrency?: number; rpm?: number; limit?: number; discoverOnly?: boolean; saveToDb?: boolean } = {};
  const breeds: string[] = [];
  
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if ((a === '--source' || a === '-s') && args[i + 1]) {
      out.source = args[++i];
    } else if ((a === '--breed' || a === '-b') && args[i + 1]) {
      // Support multiple -b flags and comma-separated values
      const breedArg = args[++i];
      // Split by comma for comma-separated list (e.g., "Poodle,Afador,Labrador Retriever")
      const parts = breedArg.split(',').map(s => s.trim()).filter(Boolean);
      breeds.push(...parts);
    } else if ((a === '--concurrency' || a === '-c') && args[i + 1]) {
      out.concurrency = Number(args[++i]);
    } else if ((a === '--rpm' || a === '-r') && args[i + 1]) {
      out.rpm = Number(args[++i]);
    } else if ((a === '--limit' || a === '-l') && args[i + 1]) {
      out.limit = Number(args[++i]);
    } else if (a === '--discover-only' || a === '-d') {
      out.discoverOnly = true;
    } else if (a === '--db' || a === '--database') {
      out.saveToDb = true;
    } else if (a === '--help' || a === '-h') {
      // eslint-disable-next-line no-console
      console.log('Usage: ts-node scripts/run-crawl.ts --source <id> [--breed "Breed1,Breed2,Breed3"] [--concurrency 6] [--rpm 240] [--limit 100] [--discover-only] [--db]');
      console.log('       Breeds can be comma-separated or use multiple --breed flags');
      console.log('       --db: Save directly to Supabase database (currently only dogtime supports this)');
      process.exit(0);
    }
  }
  
  if (breeds.length > 0) {
    out.breeds = breeds;
  }
  
  return out;
}

async function main(): Promise<void> {
  const { source, breeds, concurrency, rpm, limit, discoverOnly, saveToDb } = parseArgs(process.argv);
  if (!source) {
    // eslint-disable-next-line no-console
    console.error("--source is required (e.g., wagwalking)");
    process.exit(1);
  }
  await crawlAll({ source, onlyBreeds: breeds, concurrency, rpm, limit, discoverOnly, saveToDb });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});


