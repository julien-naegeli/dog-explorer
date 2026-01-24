/**
 * Build alias lookup map from dogell_breeds.common_names_aliases
 * 
 * Phase 2: Alias Expansion
 * 
 * This module:
 * 1. Fetches all aliases from dogell_breeds
 * 2. Builds a bidirectional lookup map
 * 3. Provides functions to expand names to all known aliases
 */

import { createClient } from '@supabase/supabase-js';
import { normalizeName } from './name-normalizer';

// Types
export interface AliasEntry {
  canonical: string;          // The canonical/primary name
  aliases: string[];          // All known aliases (normalized)
  originalAliases: string[];  // Original aliases before normalization
}

export interface AliasMap {
  // canonical -> all aliases
  byCanonical: Map<string, AliasEntry>;
  // any alias -> canonical
  byAlias: Map<string, string>;
}

/**
 * Generic breed type words that should NOT be used as standalone aliases
 * These are too generic and would cause incorrect matches
 */
const GENERIC_BREED_WORDS = new Set([
  'retriever', 'pointer', 'terrier', 'spaniel', 'hound', 'shepherd',
  'collie', 'mastiff', 'bulldog', 'poodle', 'setter', 'sheepdog',
  'greyhound', 'wolfhound', 'deerhound', 'foxhound', 'coonhound',
  'schnauzer', 'pinscher', 'spitz', 'husky', 'malamute',
  'dog', 'dogs', 'breed', 'breeds', 'puppy', 'puppies',
]);

/**
 * Parse the common_names_aliases string from dogell
 * Format: space-separated words that form aliases
 * 
 * Strategy:
 * 1. Try to detect multi-word aliases using common patterns
 * 2. Only use single words if they are proper nicknames (not generic breed types)
 */
export function parseAliasString(aliasString: string | null): string[] {
  if (!aliasString) return [];
  
  const aliases: string[] = [];
  
  // Multi-word patterns to extract complete alias phrases
  const multiWordPatterns = [
    // Language-specific names (keep full phrase)
    /\b(Berger\s+Allemand)\b/gi,
    /\b(Deutscher\s+\w+)\b/gi,
    /\b(Bouledogue\s+Français)\b/gi,
    /\b(Chien\s+\w+)\b/gi,
    // Compound breed names
    /\b(\w+\s+wolf\s*dog)\b/gi,
    /\b(Old\s+English\s+\w+)\b/gi,
    /\b(German\s+Mastiff)\b/gi,
    /\b(English\s+\w+)\b/gi,
    /\b(American\s+\w+)\b/gi,
    /\b(Hungarian\s+\w+)\b/gi,
    /\b(French\s+\w+)\b/gi,
    /\b(Irish\s+\w+)\b/gi,
    /\b(Scottish\s+\w+)\b/gi,
    /\b(Welsh\s+\w+)\b/gi,
    // Size prefixes
    /\b(Miniature\s+\w+)\b/gi,
    /\b(Giant\s+\w+)\b/gi,
    /\b(Toy\s+\w+)\b/gi,
    /\b(Standard\s+\w+)\b/gi,
    // Descriptive prefixes
    /\b(Dwarf\s+\w+)\b/gi,
    /\b(Gentle\s+Giant)\b/gi,
  ];
  
  for (const pattern of multiWordPatterns) {
    const matches = aliasString.match(pattern);
    if (matches) {
      aliases.push(...matches);
    }
  }
  
  // Now extract single-word nicknames, but EXCLUDE generic breed type words
  const parts = aliasString.split(/\s+/).filter(s => s.length > 2);
  
  for (const part of parts) {
    const lower = part.toLowerCase();
    // Only add if it's NOT a generic breed word
    if (!GENERIC_BREED_WORDS.has(lower)) {
      // Also skip if it ends with a generic suffix
      const isGenericSuffix = [...GENERIC_BREED_WORDS].some(g => 
        lower.endsWith(g) && lower !== g
      );
      if (!isGenericSuffix) {
        aliases.push(part);
      }
    }
  }
  
  // Deduplicate and return
  return [...new Set(aliases)];
}

/**
 * Fetch alias data from Supabase and build the lookup map
 * Uses pagination to fetch all records (Supabase default limit is 1000)
 */
export async function buildAliasMapFromSupabase(
  supabaseUrl: string,
  supabaseKey: string
): Promise<AliasMap> {
  const supabase = createClient(supabaseUrl, supabaseKey);
  const PAGE_SIZE = 1000;
  
  console.log('Fetching alias data from dogell_breeds...');
  
  const allData: Array<{ original_name: string; common_names_aliases: string | null }> = [];
  let offset = 0;
  let hasMore = true;
  
  while (hasMore) {
    const { data, error } = await supabase
      .from('dogell_breeds')
      .select('original_name, common_names_aliases')
      .not('common_names_aliases', 'is', null)
      .range(offset, offset + PAGE_SIZE - 1)
      .order('id');
    
    if (error) {
      throw new Error(`Failed to fetch aliases: ${error.message}`);
    }
    
    if (!data || data.length === 0) {
      hasMore = false;
      break;
    }
    
    allData.push(...data);
    offset += PAGE_SIZE;
    
    if (data.length < PAGE_SIZE) {
      hasMore = false;
    }
  }
  
  console.log(`Found ${allData.length} breeds with aliases`);
  
  return buildAliasMap(allData.map(row => ({
    name: row.original_name,
    aliases: row.common_names_aliases,
  })));
}

/**
 * Build alias map from raw data
 */
export function buildAliasMap(
  data: Array<{ name: string; aliases: string | null }>
): AliasMap {
  const byCanonical = new Map<string, AliasEntry>();
  const byAlias = new Map<string, string>();
  
  for (const row of data) {
    const canonicalNormalized = normalizeName(row.name);
    const parsedAliases = parseAliasString(row.aliases);
    
    // Normalize all aliases
    const normalizedAliases = parsedAliases.map(a => normalizeName(a));
    
    // Create entry
    const entry: AliasEntry = {
      canonical: canonicalNormalized,
      aliases: [...new Set([canonicalNormalized, ...normalizedAliases])],
      originalAliases: parsedAliases,
    };
    
    byCanonical.set(canonicalNormalized, entry);
    
    // Build reverse lookup
    for (const alias of entry.aliases) {
      if (!byAlias.has(alias)) {
        byAlias.set(alias, canonicalNormalized);
      }
    }
  }
  
  console.log(`Built alias map with ${byCanonical.size} canonical names and ${byAlias.size} alias lookups`);
  
  return { byCanonical, byAlias };
}

/**
 * Look up the canonical name for a given name/alias
 */
export function lookupCanonical(aliasMap: AliasMap, name: string): string | null {
  const normalized = normalizeName(name);
  return aliasMap.byAlias.get(normalized) || null;
}

/**
 * Get all known aliases for a canonical name
 */
export function getAliases(aliasMap: AliasMap, name: string): string[] {
  const normalized = normalizeName(name);
  
  // First check if this is a canonical name
  const entry = aliasMap.byCanonical.get(normalized);
  if (entry) {
    return entry.aliases;
  }
  
  // Otherwise, look up the canonical and get its aliases
  const canonical = aliasMap.byAlias.get(normalized);
  if (canonical) {
    const canonicalEntry = aliasMap.byCanonical.get(canonical);
    return canonicalEntry?.aliases || [normalized];
  }
  
  return [normalized];
}

/**
 * Check if two names refer to the same breed via alias lookup
 */
export function matchViaAlias(
  aliasMap: AliasMap,
  name1: string,
  name2: string
): boolean {
  const canonical1 = lookupCanonical(aliasMap, name1);
  const canonical2 = lookupCanonical(aliasMap, name2);
  
  // If both have canonicals, compare them
  if (canonical1 && canonical2) {
    return canonical1 === canonical2;
  }
  
  // If only one has a canonical, check if the other matches it
  if (canonical1) {
    return normalizeName(name2) === canonical1;
  }
  if (canonical2) {
    return normalizeName(name1) === canonical2;
  }
  
  // Neither has a canonical - check if they normalize to the same thing
  return normalizeName(name1) === normalizeName(name2);
}

/**
 * Expand a name to all its known forms (including aliases)
 */
export function expandName(aliasMap: AliasMap, name: string): string[] {
  const normalized = normalizeName(name);
  const aliases = getAliases(aliasMap, name);
  
  // Also include the original normalized form
  return [...new Set([normalized, ...aliases])];
}

/**
 * Save alias map to JSON file for caching
 */
export function serializeAliasMap(aliasMap: AliasMap): string {
  return JSON.stringify({
    byCanonical: Array.from(aliasMap.byCanonical.entries()),
    byAlias: Array.from(aliasMap.byAlias.entries()),
  }, null, 2);
}

/**
 * Load alias map from JSON
 */
export function deserializeAliasMap(json: string): AliasMap {
  const data = JSON.parse(json);
  return {
    byCanonical: new Map(data.byCanonical),
    byAlias: new Map(data.byAlias),
  };
}

// Manual alias additions for known variations not in dogell
// NOTE: Be careful NOT to add generic breed words that would match unrelated breeds
export const MANUAL_ALIASES: Record<string, string[]> = {
  // Common nicknames
  'german shepherd': ['gsd', 'alsatian', 'german shepherd dog'],
  'labrador retriever': ['lab'],
  'french bulldog': ['frenchie'],
  'english bulldog': ['british bulldog'],
  'cavalier king charles spaniel': ['cavalier', 'ckcs'],
  'yorkshire terrier': ['yorkie'],
  'miniature schnauzer': ['mini schnauzer'],
  'shih tzu': ['shih-tzu'],
  'boston terrier': ['boston bull'],
  'pomeranian': ['pom'],
  'shetland sheepdog': ['sheltie'],
  'doberman pinscher': ['doberman', 'dobie', 'dobermann'],
  'miniature pinscher': ['min pin'],
  'american staffordshire terrier': ['amstaff'],
  'staffordshire bull terrier': ['staffie', 'staffy'],
  'west highland white terrier': ['westie'],
  'pembroke welsh corgi': ['pembroke corgi', 'welsh corgi pembroke'],
  'cardigan welsh corgi': ['cardigan corgi', 'welsh corgi cardigan'],
  'australian shepherd': ['aussie'],
  'border collie': ['bc'],
  'jack russell terrier': ['jrt', 'jack russell'],
  'bichon frise': ['bichon'],
  'lhasa apso': ['lhasa'],
  'chinese shar-pei': ['shar pei', 'sharpei', 'shar-pei'],
  'chow chow': ['chow'],
  'akita': ['akita inu', 'japanese akita', 'american akita'],
  'shiba inu': ['shiba', 'japanese shiba inu'],
  'rhodesian ridgeback': ['ridgeback'],
  'weimaraner': ['weim', 'grey ghost'],
  'vizsla': ['hungarian vizsla', 'magyar vizsla'],
  'german shorthaired pointer': ['gsp'],
  'german wirehaired pointer': ['gwp'],
  'english springer spaniel': ['springer', 'spaniel english springer'],
  'irish setter': ['red setter'],
  'brittany': ['brittany spaniel', 'epagneul breton'],
  
  // Regional naming differences (UK vs US names)
  'great pyrenees': ['pyrenean mountain dog'],
  'brussels griffon': ['griffon bruxellois'],
  'spinone italiano': ['italian spinone'],
  'scottish deerhound': ['deerhound'],
  'greater swiss mountain dog': ['great swiss mountain dog'],
  'silky terrier': ['australian silky terrier'],
  'kuvasz': ['hungarian kuvasz'],
  'mudi': ['hungarian mudi'],
  'lowchen': ['lowchen little lion dog', 'little lion dog'],
  'wirehaired pointing griffon': ['korthals griffon'],
  'bavarian mountain hound': ['bavarian mountain scent hound'],
  'entlebucher mountain dog': ['entlebucher sennenhund'],
  'bergamasco sheepdog': ['bergamasco', 'bergamasco shepherd'],
  'cirneco dell etna': ['cirneco delletna'],
  
  // Miniature/Standard variants - keep as same breed with variant
  'miniature bull terrier': ['bull terrier miniature'],
  'smooth fox terrier': ['fox terrier smooth'],
  'wire fox terrier': ['fox terrier wire'],
  'rough collie': ['collie rough', 'collie'],
  'smooth collie': ['collie smooth'],
  'standard poodle': ['poodle standard'],
  'miniature poodle': ['poodle miniature'],
  'toy poodle': ['poodle toy'],
  
  // Kennel club format matches
  'chesapeake bay retriever': ['retriever chesapeake bay'],
  'curly-coated retriever': ['retriever curly coated'],
  'flat-coated retriever': ['retriever flat coated'],
  'golden retriever': ['retriever golden'],
  'nova scotia duck tolling retriever': ['retriever nova scotia duck tolling'],
  'clumber spaniel': ['spaniel clumber'],
  'field spaniel': ['spaniel field'],
  'irish water spaniel': ['spaniel irish water'],
  'sussex spaniel': ['spaniel sussex'],
  'welsh springer spaniel': ['spaniel welsh springer'],
  'american water spaniel': ['spaniel american water'],
  
  // Belgian shepherd variants
  'belgian malinois': ['belgian shepherd malinois', 'belgian shepherd dog malinois'],
  'belgian tervuren': ['belgian shepherd tervuren', 'belgian shepherd dog tervueren'],
  'belgian laekenois': ['belgian shepherd laekenois', 'belgian shepherd dog laekenois'],
  'belgian groenendael': ['belgian shepherd groenendael', 'belgian shepherd dog groenendael'],
  
  // Imported breed matches
  'azawakh': ['azawakh imp'],
  'barbet': ['barbet imp'],
  'icelandic sheepdog': ['icelandic sheepdog imp'],
  'korean jindo': ['korean jindo dog', 'korean jindo imp'],
  'polish hunting dog': ['polish hunting dog imp'],
  'grand bleu de gascogne': ['grand bleu de gascogne imp'],
  'basset bleu de gascogne': ['basset bleu de gascogne imp'],
  'pyrenean mastiff': ['pyrenean mastiff imp'],
  'portuguese pointer': ['portuguese pointer imp'],
  'black and tan coonhound': ['black tan coonhound', 'black tan coonhound imp'],
  
  // Griffon Vendéen variants
  'petit basset griffon vendeen': ['basset griffon vendeen petit', 'petit basset griffon vendéen'],
  'grand basset griffon vendeen': ['basset griffon vendeen grand', 'grand basset griffon vendéen'],
  
  // Irish Setter variants
  'irish red and white setter': ['irish red white setter'],
  
  // Foxhound
  'english foxhound': ['foxhound'],
  
  // Presa Canario
  'presa canario': ['perro de presa canario'],
  
  // Xoloitzcuintli size variants
  'xoloitzcuintli': ['xoloitzcuintle', 'mexican hairless dog', 'xolo'],
};

// Aliases that were REMOVED because they cause incorrect matches:
// - 'golden retriever': ['golden'] - "golden" is too generic
// - 'english bulldog': ['bulldog'] - conflicts with French Bulldog, American Bulldog
// - 'great dane': ['german mastiff'] - Mastiff is a separate breed
// - 'cocker spaniel': ['american cocker spaniel'] - these are distinct breeds
// - 'english cocker spaniel': ['cocker'] - too generic
// - 'pointer': ['english pointer'] - Pointer is distinct from other pointers
// - 'english setter': ['setter'] - too generic
// - 'basenji': ['african barkless dog'] - too generic

/**
 * BLOCKLIST: Pairs of breeds that should NEVER be merged together
 * even if they have similar names or high similarity scores.
 * Each entry is [normalized_name_1, normalized_name_2]
 */
export const NEVER_MERGE_PAIRS: [string, string][] = [
  // Cocker Spaniels - American and English are DIFFERENT breeds
  ['american cocker spaniel', 'english cocker spaniel'],
  ['american cocker spaniel', 'cocker spaniel'],
  ['spaniel american cocker', 'english cocker spaniel'],
  ['spaniel american cocker', 'cocker spaniel'],
  
  // Fox Terriers - Wire and Smooth are different breeds
  ['wire fox terrier', 'smooth fox terrier'],
  ['fox terrier wire', 'fox terrier smooth'],
  
  // Pointers - different national variants are different breeds
  ['german shorthaired pointer', 'german wirehaired pointer'],
  ['german shorthaired pointer', 'german longhaired pointer'],
  ['german wirehaired pointer', 'german longhaired pointer'],
  
  // Spaniels - all different breeds
  ['english springer spaniel', 'english cocker spaniel'],
  ['english springer spaniel', 'welsh springer spaniel'],
  ['irish water spaniel', 'american water spaniel'],
  
  // Collies - Rough and Smooth are different breeds in some registries
  // (but we're treating them as same breed variants in aliases above)
  
  // Corgis
  ['pembroke welsh corgi', 'cardigan welsh corgi'],
  
  // Retrievers - all different breeds
  ['golden retriever', 'labrador retriever'],
  ['flat coated retriever', 'curly coated retriever'],
  ['chesapeake bay retriever', 'labrador retriever'],
  
  // Bulldogs - all different breeds
  ['french bulldog', 'english bulldog'],
  ['french bulldog', 'american bulldog'],
  ['english bulldog', 'american bulldog'],
  
  // Hounds
  ['greyhound', 'italian greyhound'],
  ['afghan hound', 'greyhound'],
  
  // Bull Terriers
  ['bull terrier', 'staffordshire bull terrier'],
  ['bull terrier', 'american staffordshire terrier'],
  
  // Schnauzers - different size categories
  ['miniature schnauzer', 'giant schnauzer'],
  ['miniature schnauzer', 'standard schnauzer'],
  ['giant schnauzer', 'standard schnauzer'],
  
  // Poodles - sizes are typically considered same breed but variants
  // (included in aliases as same breed)
  
  // Dachshunds - all coat/size variants are same breed
  // (handled as aliases)
];

/**
 * Check if two normalized names should never be merged
 */
export function shouldNeverMerge(name1: string, name2: string): boolean {
  const n1 = name1.toLowerCase().trim();
  const n2 = name2.toLowerCase().trim();
  
  for (const [a, b] of NEVER_MERGE_PAIRS) {
    if ((n1.includes(a) && n2.includes(b)) || (n1.includes(b) && n2.includes(a))) {
      return true;
    }
    // Also check exact matches
    if ((n1 === a && n2 === b) || (n1 === b && n2 === a)) {
      return true;
    }
  }
  return false;
}

/**
 * Merge manual aliases into the alias map
 */
export function mergeManualAliases(aliasMap: AliasMap): void {
  for (const [canonical, aliases] of Object.entries(MANUAL_ALIASES)) {
    const normalizedCanonical = normalizeName(canonical);
    
    // Get or create entry
    let entry = aliasMap.byCanonical.get(normalizedCanonical);
    if (!entry) {
      entry = {
        canonical: normalizedCanonical,
        aliases: [normalizedCanonical],
        originalAliases: [],
      };
      aliasMap.byCanonical.set(normalizedCanonical, entry);
    }
    
    // Add aliases
    for (const alias of aliases) {
      const normalizedAlias = normalizeName(alias);
      if (!entry.aliases.includes(normalizedAlias)) {
        entry.aliases.push(normalizedAlias);
      }
      if (!aliasMap.byAlias.has(normalizedAlias)) {
        aliasMap.byAlias.set(normalizedAlias, normalizedCanonical);
      }
    }
  }
  
  console.log(`Merged ${Object.keys(MANUAL_ALIASES).length} manual alias entries`);
}




