/**
 * Comprehensive color mapping system for dog breed colors.
 * Handles coat colors, eye colors, and nose colors with support for:
 * - Simple base colors (black, white, brown, etc.)
 * - Multi-color combinations (Black and Tan, Blue Merle and White)
 * - Patterns (brindle, merle, roan, ticked, spotted)
 * - Color modifiers (dark, light, dilute)
 * - Special cases (heterochromia, self-colored, snow nose)
 */

// ============================================================================
// BASE COLOR PALETTE
// ============================================================================

export const BASE_COLORS: Record<string, string> = {
  // Blacks & Grays
  black: "#1a1a1a",
  charcoal: "#36454F",
  gray: "#808080",
  grey: "#808080",
  silver: "#C0C0C0",
  ash: "#B2BEB5",
  slate: "#708090",
  steel: "#71797E",
  smoke: "#848884",
  platinum: "#E5E4E2",
  
  // Whites & Creams
  white: "#FFFFFF",
  cream: "#FFFDD0",
  ivory: "#FFFFF0",
  chalk: "#F5F5F5",
  off: "#FAF9F6", // off-white
  
  // Browns
  brown: "#8B4513",
  chocolate: "#5C3317",
  liver: "#674C47",
  mahogany: "#C04000",
  chestnut: "#954535",
  cinnamon: "#D2691E",
  copper: "#B87333",
  bronze: "#CD7F32",
  havana: "#654321",
  tobacco: "#715C3C",
  walnut: "#5D432C",
  
  // Tans & Beiges
  tan: "#D2B48C",
  fawn: "#E5AA70",
  beige: "#F5F5DC",
  buff: "#F0DC82",
  biscuit: "#E4D5B7",
  wheaten: "#F5DEB3",
  sand: "#C2B280",
  caramel: "#FFD59A",
  honey: "#EB9605",
  
  // Reds & Oranges
  red: "#B22222",
  rust: "#B7410E",
  russet: "#80461B",
  orange: "#FF8C00",
  ginger: "#B06500",
  apricot: "#FBCEB1",
  peach: "#FFE5B4",
  crimson: "#DC143C",
  ruby: "#E0115F",
  
  // Golds & Yellows
  gold: "#FFD700",
  golden: "#DAA520",
  yellow: "#F0E68C",
  lemon: "#FFF44F",
  straw: "#E4D96F",
  champagne: "#F7E7CE",
  mustard: "#FFDB58",
  
  // Blues (dog coat "blue" is actually a diluted gray)
  blue: "#6B8E9F",
  "blue-gray": "#6699CC",
  "slate-blue": "#6A5ACD",
  
  // Greens (for eyes)
  green: "#228B22",
  
  // Special dog colors
  sable: "#8B7355",
  seal: "#321414",
  deadgrass: "#9B8B6C",
  sedge: "#6E5F48",
  grizzle: "#838996",
  badger: "#726E6D",
  hare: "#B8A99A",
  wolf: "#776D5A",
  deer: "#BA8759",
  lion: "#C6A664",
  bear: "#835C3B",
  
  // Dilute colors
  lilac: "#C8A2C8",
  lavender: "#E6E6FA",
  isabella: "#B39E7C",
  
  // Eye-specific colors
  amber: "#FFBF00",
  hazel: "#8E7618",
  ochre: "#CC7722",
  tawny: "#CD5700",
  
  // Nose-specific colors
  pink: "#FFC0CB",
  flesh: "#FFE4C4",
  rose: "#FF007F",
  cherry: "#DE3163",
  dudley: "#F5DEB3",
};

// ============================================================================
// PATTERN GRADIENTS
// ============================================================================

export const PATTERN_GRADIENTS: Record<string, string> = {
  // Brindle - tiger stripes pattern (simplified for small sizes)
  brindle: "repeating-linear-gradient(135deg, #8B4513 0px, #8B4513 2px, #D2B48C 2px, #D2B48C 4px)",
  "red-brindle": "repeating-linear-gradient(135deg, #B22222 0px, #B22222 2px, #D2B48C 2px, #D2B48C 4px)",
  "blue-brindle": "repeating-linear-gradient(135deg, #6B8E9F 0px, #6B8E9F 2px, #E5AA70 2px, #E5AA70 4px)",
  
  // Merle - mottled pattern (simplified: base color with darker patches)
  merle: "linear-gradient(135deg, #808080 0%, #808080 30%, #1a1a1a 30%, #1a1a1a 45%, #C0C0C0 45%, #C0C0C0 70%, #808080 70%)",
  "blue-merle": "linear-gradient(135deg, #6B8E9F 0%, #6B8E9F 30%, #1a1a1a 30%, #1a1a1a 45%, #C0C0C0 45%, #C0C0C0 70%, #6B8E9F 70%)",
  "red-merle": "linear-gradient(135deg, #B22222 0%, #B22222 30%, #8B4513 30%, #8B4513 45%, #FFFDD0 45%, #FFFDD0 70%, #B22222 70%)",
  "chocolate-merle": "linear-gradient(135deg, #5C3317 0%, #5C3317 30%, #8B4513 30%, #8B4513 45%, #FFFDD0 45%, #FFFDD0 70%, #5C3317 70%)",
  
  // Roan - blend of color and white (simplified: color fading into white)
  roan: "linear-gradient(135deg, #808080 0%, #808080 40%, #FFFFFF 60%, #FFFFFF 100%)",
  "blue-roan": "linear-gradient(135deg, #6B8E9F 0%, #1a1a1a 25%, #6B8E9F 50%, #FFFFFF 75%, #FFFFFF 100%)",
  "red-roan": "linear-gradient(135deg, #B22222 0%, #B22222 40%, #FFFFFF 60%, #FFFFFF 100%)",
  "orange-roan": "linear-gradient(135deg, #FF8C00 0%, #FF8C00 40%, #FFFFFF 60%, #FFFFFF 100%)",
  "lemon-roan": "linear-gradient(135deg, #FFF44F 0%, #FFF44F 40%, #FFFFFF 60%, #FFFFFF 100%)",
  "liver-roan": "linear-gradient(135deg, #674C47 0%, #674C47 40%, #FFFFFF 60%, #FFFFFF 100%)",
  "brown-roan": "linear-gradient(135deg, #8B4513 0%, #8B4513 40%, #FFFFFF 60%, #FFFFFF 100%)",
  
  // Ticked - color on white base (simplified)
  ticked: "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 50%, #1a1a1a 50%, #1a1a1a 55%, #FFFFFF 55%)",
  "blue-ticked": "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 50%, #6B8E9F 50%, #6B8E9F 55%, #FFFFFF 55%)",
  
  // Spotted - patches (simplified)
  spotted: "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 40%, #1a1a1a 40%, #1a1a1a 60%, #FFFFFF 60%)",
  
  // Tricolor - three distinct color segments
  tricolor: "conic-gradient(from 0deg, #1a1a1a 0deg 120deg, #FFFFFF 120deg 240deg, #D2B48C 240deg 360deg)",
  
  // Parti / Piebald - large patches
  parti: "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 50%, #1a1a1a 50%, #1a1a1a 100%)",
  piebald: "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 50%, #1a1a1a 50%, #1a1a1a 100%)",
  pied: "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 50%, #E5AA70 50%, #E5AA70 100%)",
  
  // Harlequin - white with black patches
  harlequin: "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 35%, #1a1a1a 35%, #1a1a1a 65%, #FFFFFF 65%)",
  
  // Belton - ticked pattern in setters (simplified)
  belton: "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 45%, #FF8C00 45%, #FF8C00 55%, #FFFFFF 55%)",
  "orange-belton": "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 45%, #FF8C00 45%, #FF8C00 55%, #FFFFFF 55%)",
  "blue-belton": "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 45%, #1a1a1a 45%, #1a1a1a 55%, #FFFFFF 55%)",
  "lemon-belton": "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 45%, #FFF44F 45%, #FFF44F 55%, #FFFFFF 55%)",
  "liver-belton": "linear-gradient(135deg, #FFFFFF 0%, #FFFFFF 45%, #674C47 45%, #674C47 55%, #FFFFFF 55%)",
  
  // Sable - dark tips on lighter base
  sable: "linear-gradient(180deg, #1a1a1a 0%, #8B7355 50%, #D2B48C 100%)",
  "red-sable": "linear-gradient(180deg, #1a1a1a 0%, #B22222 50%, #E5AA70 100%)",
  "gold-sable": "linear-gradient(180deg, #1a1a1a 0%, #DAA520 50%, #FFD700 100%)",
  
  // Dapple (dachshund merle)
  dapple: "linear-gradient(135deg, #8B4513 0%, #8B4513 40%, #C0C0C0 40%, #C0C0C0 60%, #8B4513 60%)",
  
  // Phantom - like Doberman markings
  phantom: "linear-gradient(180deg, #1a1a1a 0%, #1a1a1a 60%, #D2B48C 60%, #D2B48C 100%)",
  
  // Saddle - darker back
  saddle: "linear-gradient(180deg, #1a1a1a 0%, #1a1a1a 40%, #D2B48C 40%, #D2B48C 100%)",
  "black-saddle": "linear-gradient(180deg, #1a1a1a 0%, #1a1a1a 40%, #D2B48C 40%, #D2B48C 100%)",
  
  // Mantle - like a cloak
  mantle: "linear-gradient(135deg, #1a1a1a 0%, #1a1a1a 55%, #FFFFFF 55%, #FFFFFF 100%)",
  
  // Agouti - banded hairs (simplified)
  agouti: "linear-gradient(180deg, #1a1a1a 0%, #D2B48C 33%, #8B4513 66%, #D2B48C 100%)",
  
  // Sesame - red with black overlay
  sesame: "linear-gradient(135deg, #B22222 0%, #B22222 40%, #1a1a1a 40%, #1a1a1a 60%, #B22222 60%)",
  "black-sesame": "linear-gradient(135deg, #1a1a1a 0%, #1a1a1a 40%, #B22222 40%, #B22222 60%, #1a1a1a 60%)",
  "red-sesame": "linear-gradient(135deg, #B22222 0%, #B22222 40%, #1a1a1a 40%, #1a1a1a 60%, #B22222 60%)",
  
  // Wild boar - grizzled brown
  "wild-boar": "linear-gradient(180deg, #1a1a1a 0%, #8B4513 50%, #D2B48C 100%)",
  
  // Pepper and salt - gray mix
  "pepper-salt": "linear-gradient(135deg, #1a1a1a 0%, #808080 25%, #C0C0C0 50%, #808080 75%, #1a1a1a 100%)",
  "pepper-and-salt": "linear-gradient(135deg, #1a1a1a 0%, #808080 25%, #C0C0C0 50%, #808080 75%, #1a1a1a 100%)",
  
  // Grizzle - mix of colors
  grizzle: "linear-gradient(135deg, #838996 0%, #D2B48C 50%, #838996 100%)",
  
  // Heterochromia for eyes
  heterochromia: "linear-gradient(90deg, #8E7618 0%, #8E7618 50%, #6B8E9F 50%, #6B8E9F 100%)",
  "bi-eyed": "linear-gradient(90deg, #8B4513 0%, #8B4513 50%, #6B8E9F 50%, #6B8E9F 100%)",
  "odd-eyed": "linear-gradient(90deg, #DAA520 0%, #DAA520 50%, #6B8E9F 50%, #6B8E9F 100%)",
  
  // Snow nose
  "snow-nose": "linear-gradient(180deg, #1a1a1a 0%, #1a1a1a 60%, #FFC0CB 60%, #FFC0CB 100%)",
  
  // Butterfly nose
  "butterfly-nose": "linear-gradient(135deg, #1a1a1a 0%, #1a1a1a 50%, #FFC0CB 50%, #FFC0CB 100%)",
};

// ============================================================================
// SPECIAL DESCRIPTORS
// ============================================================================

const PATTERN_KEYWORDS = [
  "merle", "brindle", "roan", "ticked", "spotted", "dapple",
  "tricolor", "tri-color", "tri color", "tricolour", "tri-colour",
  "parti", "piebald", "pied", "harlequin", "belton",
  "sable", "phantom", "saddle", "mantle", "agouti", "sesame",
  "wild boar", "wildboar", "pepper", "salt", "grizzle",
  "mottled", "flecked", "speckled", "patched", "marked"
];

const COLOR_MODIFIERS = [
  "light", "dark", "pale", "deep", "rich", "clear", "dilute"
];

const MULTI_COLOR_SEPARATORS = /\s+(?:and|&|with|,)\s+/i;

// ============================================================================
// PARSED COLOR INTERFACE
// ============================================================================

export interface ParsedColor {
  colors: string[];           // Array of CSS colors (hex or gradients)
  displayName: string;        // Original color name for tooltip
  isPattern: boolean;         // True for merle, brindle, etc.
  isMultiColor: boolean;      // True for "Black and Tan"
  patternName?: string;       // Name of pattern if applicable
}

// ============================================================================
// COLOR PARSING FUNCTIONS
// ============================================================================

/**
 * Normalize a color string for matching
 */
function normalizeColorString(color: string): string {
  return color
    .toLowerCase()
    .trim()
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ");
}

/**
 * Check if a color string contains a pattern keyword
 */
function detectPattern(normalized: string): string | null {
  for (const pattern of PATTERN_KEYWORDS) {
    if (normalized.includes(pattern)) {
      // Normalize pattern name for lookup
      const patternKey = pattern.replace(/\s+/g, "-");
      return patternKey;
    }
  }
  return null;
}

/**
 * Extract base color from a potentially modified color name
 */
function extractBaseColor(colorPart: string): string | null {
  const normalized = normalizeColorString(colorPart);
  
  // Remove modifiers
  let cleaned = normalized;
  for (const modifier of COLOR_MODIFIERS) {
    cleaned = cleaned.replace(new RegExp(`\\b${modifier}\\b`, "gi"), "").trim();
  }
  
  // Try direct match first
  if (BASE_COLORS[cleaned]) {
    return BASE_COLORS[cleaned];
  }
  
  // Try to find a base color within the string
  for (const [colorName, hexValue] of Object.entries(BASE_COLORS)) {
    if (cleaned.includes(colorName) || normalized.includes(colorName)) {
      return hexValue;
    }
  }
  
  return null;
}

/**
 * Get a gradient for multi-color combinations
 */
function createMultiColorGradient(colors: string[]): string {
  if (colors.length === 0) return BASE_COLORS.gray;
  if (colors.length === 1) return colors[0];
  if (colors.length === 2) {
    return `linear-gradient(135deg, ${colors[0]} 0%, ${colors[0]} 50%, ${colors[1]} 50%, ${colors[1]} 100%)`;
  }
  if (colors.length === 3) {
    return `conic-gradient(from 0deg, ${colors[0]} 0deg 120deg, ${colors[1]} 120deg 240deg, ${colors[2]} 240deg 360deg)`;
  }
  // For 4+ colors, use conic gradient with equal segments
  const segments = colors.map((c, i) => {
    const startDeg = (360 / colors.length) * i;
    const endDeg = (360 / colors.length) * (i + 1);
    return `${c} ${startDeg}deg ${endDeg}deg`;
  }).join(", ");
  return `conic-gradient(from 0deg, ${segments})`;
}

/**
 * Parse a color name and return structured color information
 */
export function parseColorName(name: string, category: "coat" | "eye" | "nose" = "coat"): ParsedColor {
  const displayName = name;
  const normalized = normalizeColorString(name);
  
  // Handle special cases first
  if (normalized.includes("any color") || normalized.includes("various") || normalized === "any") {
    return {
      colors: ["conic-gradient(from 0deg, #B22222 0deg 60deg, #DAA520 60deg 120deg, #1a1a1a 120deg 180deg, #8B4513 180deg 240deg, #808080 240deg 300deg, #FFFFFF 300deg 360deg)"],
      displayName,
      isPattern: true,
      isMultiColor: true,
      patternName: "various"
    };
  }
  
  // Handle self-colored (nose matches coat)
  if (normalized.includes("self-color") || normalized.includes("self color")) {
    return {
      colors: [BASE_COLORS.brown],
      displayName,
      isPattern: false,
      isMultiColor: false
    };
  }
  
  // Check for heterochromia/bi-eyed (eyes only)
  if (category === "eye" && (normalized.includes("heterochrom") || normalized.includes("bi-eyed") || normalized.includes("odd-eyed") || normalized.includes("one of each"))) {
    return {
      colors: [PATTERN_GRADIENTS.heterochromia],
      displayName,
      isPattern: true,
      isMultiColor: true,
      patternName: "heterochromia"
    };
  }
  
  // Check for snow nose
  if (category === "nose" && normalized.includes("snow")) {
    return {
      colors: [PATTERN_GRADIENTS["snow-nose"]],
      displayName,
      isPattern: true,
      isMultiColor: true,
      patternName: "snow-nose"
    };
  }
  
  // Check for tricolor explicitly listed (before multi-color split)
  if (normalized.includes("tricolor") || normalized.includes("tri-color") || normalized.includes("tri color")) {
    // Try to extract the colors if specified, e.g., "Tricolor (Black, Tan, White)"
    const match = name.match(/\(([^)]+)\)/);
    if (match) {
      const innerColors = match[1].split(/[,\s]+(?:and)?\s*/).map(c => c.trim()).filter(Boolean);
      const resolvedColors = innerColors.map(c => extractBaseColor(c)).filter(Boolean) as string[];
      if (resolvedColors.length >= 2) {
        return {
          colors: [createMultiColorGradient(resolvedColors)],
          displayName,
          isPattern: true,
          isMultiColor: true,
          patternName: "tricolor"
        };
      }
    }
    return {
      colors: [PATTERN_GRADIENTS.tricolor],
      displayName,
      isPattern: true,
      isMultiColor: true,
      patternName: "tricolor"
    };
  }
  
  // Check for multi-color combinations BEFORE pattern detection
  // This ensures "Blue Roan and Tan" is split into ["Blue Roan", "Tan"] first
  const parts = normalized.split(MULTI_COLOR_SEPARATORS);
  if (parts.length > 1) {
    const resolvedColors: string[] = [];
    for (const part of parts) {
      // Recursively parse each part (handles patterns like "Blue Roan")
      const partResult = parseColorName(part, category);
      resolvedColors.push(...partResult.colors);
    }
    
    if (resolvedColors.length > 1) {
      return {
        colors: resolvedColors,
        displayName,
        isPattern: false,
        isMultiColor: true
      };
    }
    if (resolvedColors.length === 1) {
      return {
        colors: resolvedColors,
        displayName,
        isPattern: false,
        isMultiColor: false
      };
    }
  }
  
  // Check for pattern (single pattern, not combined with "and")
  const patternKey = detectPattern(normalized);
  if (patternKey) {
    // Pattern with color modifier (e.g., "Blue Merle", "Red Brindle", "Blue Roan")
    const colorBeforePattern = normalized.split(patternKey)[0].trim();
    if (colorBeforePattern) {
      // Create a tinted version of the pattern key
      const tintedPatternKey = `${colorBeforePattern}-${patternKey}`.replace(/\s+/g, "-");
      if (PATTERN_GRADIENTS[tintedPatternKey]) {
        return {
          colors: [PATTERN_GRADIENTS[tintedPatternKey]],
          displayName,
          isPattern: true,
          isMultiColor: false,
          patternName: tintedPatternKey
        };
      }
    }
    
    // Try to get the base pattern gradient
    const patternGradient = PATTERN_GRADIENTS[patternKey];
    if (patternGradient) {
      return {
        colors: [patternGradient],
        displayName,
        isPattern: true,
        isMultiColor: false,
        patternName: patternKey
      };
    }
    
    // Fall back to base color if pattern not found
    const baseColor = extractBaseColor(colorBeforePattern || normalized);
    if (baseColor) {
      return {
        colors: [baseColor],
        displayName,
        isPattern: true,
        isMultiColor: false,
        patternName: patternKey
      };
    }
  }
  
  // Simple single color lookup
  const baseColor = extractBaseColor(normalized);
  if (baseColor) {
    return {
      colors: [baseColor],
      displayName,
      isPattern: false,
      isMultiColor: false
    };
  }
  
  // Fallback - try to find any color word in the name
  for (const [colorName, hexValue] of Object.entries(BASE_COLORS)) {
    if (normalized.includes(colorName)) {
      return {
        colors: [hexValue],
        displayName,
        isPattern: false,
        isMultiColor: false
      };
    }
  }
  
  // Ultimate fallback
  return {
    colors: [BASE_COLORS.gray],
    displayName,
    isPattern: false,
    isMultiColor: false
  };
}

/**
 * Get the primary display color for a parsed color
 * For multi-colors, returns a gradient; otherwise returns the first color
 */
export function getPrimaryDisplayColor(parsed: ParsedColor): string {
  if (parsed.isPattern && parsed.colors.length === 1) {
    return parsed.colors[0];
  }
  if (parsed.isMultiColor && parsed.colors.length > 1) {
    return createMultiColorGradient(parsed.colors);
  }
  return parsed.colors[0] || BASE_COLORS.gray;
}

/**
 * Convenience function to get display color directly from a color name
 */
export function getColorDisplay(name: string, category: "coat" | "eye" | "nose" = "coat"): string {
  const parsed = parseColorName(name, category);
  return getPrimaryDisplayColor(parsed);
}

