import type { Breed } from "@/data/schema";

// Re-export the Breed type for use in components
export type { Breed };

// Image type from schema
export interface BreedImage {
  url: string;
  alt?: string;
  source?: string;
}

// Helper to parse images from breed data
export function parseImages(images: unknown): BreedImage[] {
  if (!images) return [];
  
  if (Array.isArray(images)) {
    return images.map((img) => {
      if (typeof img === "string") {
        return { url: img, alt: "" };
      }
      if (typeof img === "object" && img !== null && "url" in img) {
        return img as BreedImage;
      }
      return null;
    }).filter(Boolean) as BreedImage[];
  }
  
  if (typeof images === "string") {
    try {
      const parsed = JSON.parse(images);
      return parseImages(parsed);
    } catch {
      return [{ url: images, alt: "" }];
    }
  }
  
  return [];
}

// Helper for formatting ranges
export function formatRange(min: number | null, max: number | null, unit: string = ""): string {
  if (min === null && max === null) return "—";
  if (min === max || min === null) return `${max}${unit}`;
  if (max === null) return `${min}${unit}+`;
  return `${min}–${max}${unit}`;
}

// Helper for rating labels
export const RATING_LABELS = ["Very Low", "Low", "Moderate", "High", "Very High"] as const;

export function getRatingLabel(rating: number | null | undefined): string {
  if (!rating) return "Unknown";
  const index = Math.min(4, Math.max(0, Math.round(rating) - 1));
  return RATING_LABELS[index];
}

// Helper for getting CSS color variable based on rating
export function getRatingColorVar(rating: number | null | undefined): string {
  if (!rating) return "var(--muted)";
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  return `var(--rating-${clamped})`;
}

// Polarity type: whether higher values are desirable or not
export type RatingPolarity = "higher-is-better" | "higher-is-worse" | "neutral";

// Smart color system based on polarity
// CSS variables: --rating-1 = teal/green (good), --rating-5 = red/pink (bad)
// Higher-is-better: rating 5 should show green (good), rating 1 should show red (bad)
// Higher-is-worse: rating 5 should show red (bad), rating 1 should show green (good)
export function getSmartRatingColor(
  rating: number | null | undefined, 
  polarity: RatingPolarity = "neutral"
): string {
  if (!rating) return "var(--muted)";
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  
  if (polarity === "neutral") {
    // Default behavior - use existing scale (1=green → 5=red)
    return `var(--rating-${clamped})`;
  }
  
  // Smart color mapping
  // Default scale: 1=green, 5=red (higher values = worse colors)
  // For higher-is-better: invert (high value = good = green, low value = bad = red)
  // For higher-is-worse: use as-is (high value = bad = red, low value = good = green)
  const colorIndex = polarity === "higher-is-better" 
    ? 6 - clamped  // 5→1(green), 1→5(red) - inverted for positive traits
    : clamped;      // 5→5(red), 1→1(green) - as-is for negative traits
  
  return `var(--rating-${colorIndex})`;
}

// Fixed icon colors for each rating field (consistent across all values)
export const FIELD_ICON_COLORS: Record<string, string> = {
  // Care fields
  exercise_needs: "var(--rating-4)",       // orange
  grooming_needs: "var(--rating-1)",       // pink/red
  shedding_level: "var(--rating-3)",       // yellow
  drooling_level: "var(--rating-2)",       // teal
  
  // Mental fields
  trainability: "var(--rating-5)",         // blue
  intelligence: "var(--rating-5)",         // blue
  mental_stimulation: "var(--rating-5)",   // blue
  
  // Social/lifestyle fields
  first_time_owners: "var(--rating-2)",    // teal/green
  apartment: "var(--rating-5)",            // blue
  being_alone: "var(--rating-4)",          // orange
  
  // Social traits
  good_with_children: "var(--rating-2)",   // teal
  good_with_dogs: "var(--rating-2)",       // teal
  good_with_cats: "var(--rating-2)",       // teal
  good_with_strangers: "var(--rating-2)",  // teal
  affectionate: "var(--rating-1)",         // pink
  
  // Behavior
  barking: "var(--rating-4)",              // orange
  playfulness: "var(--rating-3)",          // yellow
  energy_level: "var(--rating-4)",         // orange
  
  // Physical stats (icons in top row)
  weight: "var(--rating-3)",               // yellow
  height: "var(--rating-2)",               // teal
  lifespan: "var(--rating-1)",             // pink
  daily_exercise: "var(--rating-4)",       // orange
  
  // Default
  default: "var(--muted-foreground)",
};

export function getFieldIconColor(fieldKey: string): string {
  return FIELD_ICON_COLORS[fieldKey] || FIELD_ICON_COLORS.default;
}

// Field polarity configuration
export const FIELD_POLARITIES: Record<string, RatingPolarity> = {
  // Higher is better (more is desirable)
  rating_trainability: "higher-is-better",
  rating_intelligence: "higher-is-better",
  rating_good_for_novice_owners: "higher-is-better",
  rating_apartment_suitability: "higher-is-better",
  rating_tolerates_being_alone: "higher-is-better",
  rating_good_with_children: "higher-is-better",
  rating_good_with_other_dogs: "higher-is-better",
  rating_good_with_cats: "higher-is-better",
  rating_good_with_strangers: "higher-is-better",
  rating_affectionate_with_family: "higher-is-better",
  rating_playfulness: "higher-is-better",
  rating_cold_weather_tolerance: "higher-is-better",
  rating_hot_weather_tolerance: "higher-is-better",
  rating_general_health: "higher-is-better",
  rating_overall_friendliness: "higher-is-better",
  rating_overall_trainability: "higher-is-better",
  rating_overall_adaptability: "higher-is-better",
  rating_office_friendly: "higher-is-better",
  rating_watchdog_instinct: "higher-is-better",
  
  // Higher is worse (more is undesirable)
  rating_exercise_needs: "higher-is-worse",
  rating_grooming_needs: "higher-is-worse",
  rating_shedding_level: "higher-is-worse",
  rating_drooling_level: "higher-is-worse",
  rating_barking_level: "higher-is-worse",
  rating_prey_drive: "higher-is-worse",
  rating_wanderlust: "higher-is-worse",
  rating_mouthiness: "higher-is-worse",
  rating_mental_stimulation_needs: "higher-is-worse",
  rating_obesity_tendency: "higher-is-worse",
  rating_stinkiness: "higher-is-worse",
  rating_intensity: "higher-is-worse",
  rating_sleeping_needs: "neutral", // depends on perspective
  rating_weight_gain_tendency: "higher-is-worse",
  
  // Neutral (context-dependent)
  rating_energy_level: "neutral",
  rating_sensitivity_level: "neutral",
  rating_territorial: "neutral",
  rating_family_dog: "higher-is-better",
  rating_overall_health_grooming: "higher-is-better",
};

export function getFieldPolarity(fieldKey: string): RatingPolarity {
  return FIELD_POLARITIES[fieldKey] || "neutral";
}

// Size display config
export const SIZE_CONFIG: Record<string, { label: string; index: number; color: string }> = {
  toy: { label: "Toy", index: 0, color: "var(--rating-1)" },
  small: { label: "Small", index: 1, color: "var(--rating-2)" },
  medium: { label: "Medium", index: 2, color: "var(--rating-3)" },
  large: { label: "Large", index: 3, color: "var(--rating-4)" },
  giant: { label: "Giant", index: 4, color: "var(--rating-5)" },
};

// Capability config
export const CAPABILITY_CONFIG = {
  capability_service_dog: { label: "Service Dog", icon: "🦮", color: "var(--capability-service)" },
  capability_therapy_dog: { label: "Therapy Dog", icon: "💕", color: "var(--capability-therapy)" },
  capability_search_rescue: { label: "Search & Rescue", icon: "🔍", color: "var(--capability-search)" },
  capability_scent_detection: { label: "Scent Detection", icon: "👃", color: "var(--capability-scent)" },
  capability_guard_dog: { label: "Guard Dog", icon: "🛡️", color: "var(--capability-guard)" },
  capability_herding: { label: "Herding", icon: "🐑", color: "var(--capability-herding)" },
  capability_hunting: { label: "Hunting", icon: "🎯", color: "var(--capability-hunting)" },
  capability_draft_work: { label: "Draft Work", icon: "📦", color: "var(--rating-3)" },
  capability_maritime_work: { label: "Maritime Work", icon: "⚓", color: "var(--rating-5)" },
  capability_military_history: { label: "Military History", icon: "⚔️", color: "var(--rating-4)" },
} as const;

// Group colors for badges
export const GROUP_COLORS: Record<string, string> = {
  "Sporting": "var(--rating-2)",
  "Hound": "var(--rating-4)",
  "Working": "var(--rating-5)",
  "Terrier": "var(--rating-3)",
  "Toy": "var(--rating-1)",
  "Non-Sporting": "var(--rating-3)",
  "Herding": "var(--capability-herding)",
  "Foundation Stock Service": "var(--capability-service)",
  "Miscellaneous Class": "var(--capability-scent)",
};

export function getGroupColor(group: string | null): string {
  if (!group) return "var(--primary)";
  return GROUP_COLORS[group] || "var(--primary)";
}

