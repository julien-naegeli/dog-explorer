/**
 * Country name to ISO 3166-1 alpha-2 code mapping
 * Includes special handling for UK regions (England, Scotland, Wales)
 * and historical country names
 */

const COUNTRY_CODES: Record<string, string> = {
  // Standard countries (alphabetical)
  "afghanistan": "af",
  "albania": "al",
  "argentina": "ar",
  "armenia": "am",
  "aruba": "aw",
  "australia": "au",
  "austria": "at",
  "belgium": "be",
  "bolivia": "bo",
  "bosnia and herzegovina": "ba",
  "brazil": "br",
  "bulgaria": "bg",
  "canada": "ca",
  "chile": "cl",
  "china": "cn",
  "colombia": "co",
  "croatia": "hr",
  "cuba": "cu",
  "czech republic": "cz",
  "democratic republic of the congo": "cd",
  "congo": "cd",
  "denmark": "dk",
  "egypt": "eg",
  "estonia": "ee",
  "finland": "fi",
  "france": "fr",
  "french polynesia": "pf",
  "georgia": "ge",
  "germany": "de",
  "greece": "gr",
  "greenland": "gl",
  "guatemala": "gt",
  "hungary": "hu",
  "iceland": "is",
  "india": "in",
  "indonesia": "id",
  "ireland": "ie",
  "israel": "il",
  "italy": "it",
  "japan": "jp",
  "kazakhstan": "kz",
  "kyrgyzstan": "kg",
  "korea": "kr",
  "south korea": "kr",
  "lithuania": "lt",
  "madagascar": "mg",
  "malaysia": "my",
  "mali": "ml",
  "malta": "mt",
  "mexico": "mx",
  "montenegro": "me",
  "morocco": "ma",
  "nepal": "np",
  "netherlands": "nl",
  "new guinea": "pg",
  "new zealand": "nz",
  "north macedonia": "mk",
  "norway": "no",
  "pakistan": "pk",
  "peru": "pe",
  "poland": "pl",
  "portugal": "pt",
  "puerto rico": "pr",
  "romania": "ro",
  "russia": "ru",
  "serbia": "rs",
  "slovakia": "sk",
  "slovenia": "si",
  "south africa": "za",
  "spain": "es",
  "sri lanka": "lk",
  "sweden": "se",
  "switzerland": "ch",
  "tahiti": "pf",
  "taiwan": "tw",
  "thailand": "th",
  "turkey": "tr",
  "ukraine": "ua",
  "uruguay": "uy",
  "venezuela": "ve",
  "vietnam": "vn",
  "zimbabwe": "zw",

  // UK regions (flag-icons supports these as gb-eng, gb-sct, gb-wls)
  "england": "gb-eng",
  "scotland": "gb-sct",
  "wales": "gb-wls",
  "united kingdom": "gb",
  "great britain": "gb",
  "uk": "gb",

  // USA variants
  "united states": "us",
  "united states of america": "us",
  "usa": "us",

  // Historical names
  "czechoslovakia": "cz",
};

// Regions that don't have valid ISO codes (will show text-only)
const UNMAPPABLE_REGIONS = new Set([
  "unknown",
  "unknown (designer breed)",
  "unknown (hybrid)",
  "tibet",
  "central asia",
  "central africa",
  "caucasus mountain region",
  "europe",
  "middle east",
  "north america",
  "fertile crescent",
  "ancient egypt",
  "multiple",
  "southern africa",
]);

/**
 * Delimiters used in multi-country origin strings
 */
const DELIMITERS = [" / ", ", ", " & ", " and ", "/"];

/**
 * Clean a country name by removing parenthetical notes like "(Parent Breeds)"
 */
function cleanCountryName(name: string): string {
  return name
    .replace(/\s*\(.*?\)\s*/g, "") // Remove parenthetical content
    .replace(/\s+/g, " ") // Normalize whitespace
    .trim();
}

/**
 * Parse a country of origin string into individual country names
 */
export function parseOriginString(origin: string): string[] {
  let parts = [origin];

  // Split by each delimiter
  for (const delimiter of DELIMITERS) {
    parts = parts.flatMap((part) => part.split(delimiter));
  }

  // Clean and filter empty parts
  return parts.map(cleanCountryName).filter((p) => p.length > 0);
}

/**
 * Get the ISO country code for a country name
 * Returns null if the country cannot be mapped
 */
export function getCountryCode(countryName: string): string | null {
  const normalized = countryName.toLowerCase().trim();

  // Check if it's an unmappable region
  if (UNMAPPABLE_REGIONS.has(normalized)) {
    return null;
  }

  // Look up in our mapping
  return COUNTRY_CODES[normalized] || null;
}

export interface ParsedCountry {
  name: string;
  code: string | null;
}

/**
 * Parse a country of origin string and return structured data
 * for each country including its display name and ISO code
 */
export function parseCountryOrigin(origin: string | null): ParsedCountry[] {
  if (!origin) return [];

  const countryNames = parseOriginString(origin);

  return countryNames.map((name) => ({
    name,
    code: getCountryCode(name),
  }));
}

/**
 * Check if any countries in the origin string have valid flags
 */
export function hasValidFlags(origin: string | null): boolean {
  const countries = parseCountryOrigin(origin);
  return countries.some((c) => c.code !== null);
}


