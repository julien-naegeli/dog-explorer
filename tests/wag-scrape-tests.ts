import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const RAW_FILE = path.join(ROOT, 'data', 'raw', 'wagwalking.jsonl');

function runOnce(breed: string): void {
  const res = spawnSync(
    'ts-node',
    [
      '--compiler-options', '{"module":"commonjs"}',
      'scripts/run-crawl.ts',
      '--source', 'wagwalking',
      '--breed', breed,
      '--concurrency', '2',
      '--rpm', '180',
    ],
    { stdio: 'inherit', timeout: 180000, env: { ...process.env, CRAWLEE_PURGE_ON_START: '1' } },
  );
  if (res.status !== 0) throw new Error('crawl command failed');
}

function readLast(): any {
  const buf = fs.readFileSync(RAW_FILE, 'utf8');
  const lines = buf.split('\n').map((l) => l.trim()).filter(Boolean);
  return JSON.parse(lines[lines.length - 1] as string);
}

function assertAfador(got: any): void {
  if (got.source !== 'wagwalking') throw new Error('source mismatch');
  if (got.original_name !== 'Afador') throw new Error('Afador name mismatch');
  if (!Array.isArray(got.images) || !/\/hero\//.test(got.images[0])) throw new Error('Afador hero image missing');
  const f = got.fields || {};
  if (f['name_ld'] !== 'Afador') throw new Error('Afador name_ld mismatch');
  if (!Array.isArray(f['mix_of']) || f['mix_of'].length < 2) throw new Error('Afador mix_of missing parents');
  // Similar maintenance vs similarly sized should not be exactly equal
  if (Array.isArray(f['similar maintenance breeds']) && Array.isArray(f['similarly sized breeds'])) {
    const namesA = (f['similar maintenance breeds'] as any[]).map((x) => String(x?.name || '').toLowerCase()).filter(Boolean);
    const namesB = (f['similarly sized breeds'] as any[]).map((x) => String(x?.name || '').toLowerCase()).filter(Boolean);
    const keyA = Array.from(new Set(namesA)).sort().join('|');
    const keyB = Array.from(new Set(namesB)).sort().join('|');
    if (keyA === keyB) throw new Error('Afador similar-maintenance names equal similarly-sized names (should differ)');
  }
}

function assertAiredalePopularMixes(got: any): void {
  if (got.source !== 'wagwalking') throw new Error('source mismatch');
  if (!/Airedale Terrier/i.test(got.original_name)) throw new Error('Airedale name mismatch');
  const f = got.fields || {};
  const items = f['popular_mixes'];
  if (!Array.isArray(items) || items.length === 0) throw new Error('popular_mixes missing');
  const hasNames = items.every((it: any) => typeof it?.name === 'string' && it.name.length > 0);
  if (!hasNames) throw new Error('popular_mixes invalid items');
  // Similar maintenance vs similarly sized should not be exactly equal
  if (Array.isArray(f['similar maintenance breeds']) && Array.isArray(f['similarly sized breeds'])) {
    const namesA = (f['similar maintenance breeds'] as any[]).map((x) => String(x?.name || '').toLowerCase()).filter(Boolean);
    const namesB = (f['similarly sized breeds'] as any[]).map((x) => String(x?.name || '').toLowerCase()).filter(Boolean);
    const keyA = Array.from(new Set(namesA)).sort().join('|');
    const keyB = Array.from(new Set(namesB)).sort().join('|');
    if (keyA === keyB) throw new Error('Airedale similar-maintenance names equal similarly-sized names (should differ)');
  }
}

function assertBerneseAverageAndHealth(got: any): void {
  if (got.source !== 'wagwalking') throw new Error('source mismatch');
  if (!/Bernese Mountain Dog/i.test(got.original_name)) throw new Error('Bernese name mismatch');
  const f = got.fields || {};
  // Average size male/female present
  const avg = f['average size'];
  if (!avg || typeof avg !== 'object' || !avg.male || !avg.female) throw new Error('average size missing male/female');
  if (!avg.male.height || !avg.male.weight || !avg.female.height || !avg.female.weight) throw new Error('average size stats missing');
  // Health risks is a map with overview and specific keys
  const risks = f['health risks'];
  if (!risks || typeof risks !== 'object') throw new Error('health risks missing');
  if (!risks.overview) throw new Error('health risks overview missing');
  const keys = Object.keys(risks as Record<string, unknown>).map((k) => k.toLowerCase());
  if (!keys.find((k) => /bloat/.test(k))) throw new Error('health risks missing bloat');
  if (!keys.find((k) => /hip/.test(k))) throw new Error('health risks missing hip');
  if (!keys.find((k) => /elbow/.test(k))) throw new Error('health risks missing elbow');
  // Food map
  const food = f['food'];
  if (!food || typeof food !== 'object') throw new Error('food map missing');
  if (!food.cups_per_day || !food.daily_cost || !food.monthly_cost) throw new Error('food fields missing');
  // Growth by month (size section entries present)
  const gbm = f['growth_by_month'];
  if (!Array.isArray(gbm) || gbm.length === 0) throw new Error('growth_by_month missing');
  const anyAge = gbm.find((e: any) => /months?/i.test(e?.age || ''));
  if (!anyAge) throw new Error('growth_by_month ages missing');
  const anyMale = gbm.find((e: any) => e?.male?.height && e?.male?.weight);
  const anyFemale = gbm.find((e: any) => e?.female?.height && e?.female?.weight);
  if (!anyMale || !anyFemale) throw new Error('growth_by_month gender stats missing');
  // Top breeders list
  const breeders = f['top_breeders'];
  if (!Array.isArray(breeders) || breeders.length === 0) throw new Error('top_breeders missing');
  const hasName = breeders.every((b: any) => typeof b?.name === 'string' && b.name.length > 0);
  if (!hasName) throw new Error('top_breeders missing names');
}

function unlinkIfExists(p: string) {
  try { fs.unlinkSync(p); } catch {}
}

// Afador
unlinkIfExists(RAW_FILE);
runOnce('Afador');
assertAfador(readLast());

// Airedale Terrier
unlinkIfExists(RAW_FILE);
runOnce('Airedale Terrier');
assertAiredalePopularMixes(readLast());

// Bernese Mountain Dog
unlinkIfExists(RAW_FILE);
runOnce('Bernese Mountain Dog');
assertBerneseAverageAndHealth(readLast());

// eslint-disable-next-line no-console
console.log('OK: Wagwalking tests passed (Afador, Airedale Terrier, Bernese Mountain Dog).');


