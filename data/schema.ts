import { z } from "zod";

// ============================================================================
// Base Types
// ============================================================================

export const RatingSchema = z.number().int().min(1).max(5).nullable();

export const SizeCategorySchema = z.enum([
  "toy",
  "small", 
  "medium",
  "large",
  "giant"
]).nullable();

export const CoatLengthSchema = z.enum([
  "hairless",
  "short",
  "medium",
  "long"
]).nullable();

// Coat Type: structural properties (single/double layer, etc.)
export const CoatTypeValueSchema = z.enum([
  "single",
  "double",
  "hairless",
  "waterproof"
]);

export const CoatTypeSchema = z.array(CoatTypeValueSchema).nullable();

// Coat Texture: surface feel/appearance
export const CoatTextureValueSchema = z.enum([
  "straight",
  "smooth",
  "wiry",
  "wavy",
  "curly",
  "silky",
  "corded",
  "feathered",
  "dense"
]);

export const CoatTextureSchema = z.array(CoatTextureValueSchema).nullable();

export const BreedTypeSchema = z.enum([
  "purebred",
  "mixed",
  "designer"
]).nullable();

// ============================================================================
// Canonical Activities (normalized from 564 variations to 99)
// ============================================================================

export const CanonicalActivitySchema = z.enum([
  "agility", "obedience", "rally", "flyball", "conformation", "freestyle",
  "treibball", "schutzhund", "french-ring-sport", "terrier-trials", "dalmatian-road-trials",
  "fetch", "frisbee", "retrieving", "ball-games", "tug", "roughhousing",
  "walking", "jogging", "running", "hiking", "backpacking", "camping",
  "swimming", "dock-diving", "water-retrieving", "water-sports", "kayaking", "maritime-work",
  "herding", "livestock-guarding", "nosework", "tracking", "scent-detection", "blood-trailing",
  "hunting", "bird-hunting", "pointing", "field-trials", "treeing", "ratting", "truffle-hunting",
  "barn-hunt", "earthdog", "lure-coursing", "fastcat", "racing",
  "tricks", "training", "sled-pulling", "weight-pulling", "carting",
  "bikejoring", "skijoring", "canicross", "biking",
  "guard-duty", "patrolling", "protection-work",
  "search-and-rescue", "therapy-work", "police-work", "military-work", "farm-work",
  "cuddling", "lounging", "family-time", "family-activities", "family-outings", "companionship",
  "dog-park", "socializing", "playing", "indoor-play", "outdoor-play", "yard-play",
  "chasing", "chasing-wildlife", "chasing-toys",
  "puzzle-toys", "mental-stimulation", "hide-and-seek",
  "interactive-games", "interactive-toys",
  "chewing", "digging", "climbing", "jumping", "exploring",
  "obstacle-courses", "parkour", "skateboarding", "beach-trips", "snow-play",
  "playing-with-children", "playing-with-toys", "being-center-of-attention",
  "canine-sports", "performance-trials",
]);

export type CanonicalActivity = z.infer<typeof CanonicalActivitySchema>;

// ============================================================================
// Image Schema
// ============================================================================

export const ImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().optional(),
  source: z.string().optional(),
});

// ============================================================================
// Source Schema
// ============================================================================

export const SourceReferenceSchema = z.object({
  table: z.string(),
  url: z.string().url().optional(),
  fetched_at: z.string().datetime().optional(),
});

// ============================================================================
// Physical Standard Schema (from Kennel Club UK)
// ============================================================================

export const PhysicalStandardSchema = z.object({
  head_and_skull: z.string().optional(),
  eyes: z.string().optional(),
  ears: z.string().optional(),
  mouth: z.string().optional(),
  neck: z.string().optional(),
  forequarters: z.string().optional(),
  body: z.string().optional(),
  hindquarters: z.string().optional(),
  feet: z.string().optional(),
  tail: z.string().optional(),
  gait_movement: z.string().optional(),
  coat: z.string().optional(),
  colour: z.string().optional(),
  size: z.string().optional(),
  faults: z.string().optional(),
}).nullable();

// ============================================================================
// Source Confidence Schema
// ============================================================================

export const SourceConfidenceSchema = z.record(
  z.string(), // field name
  z.object({
    confidence: z.number().min(0).max(1),
    source: z.string(),
    method: z.string().optional(),
  })
).nullable();

// ============================================================================
// Main Breed Schema
// ============================================================================

export const BreedSchema = z.object({
  // Core identity
  id: z.number().int().positive().optional(),
  slug: z.string().min(1),
  canonical_name: z.string().min(1),
  alternate_names: z.array(z.string()).nullable(),
  
  // Classification
  breed_group: z.string().nullable(),
  akc_group: z.string().nullable(),
  fci_group: z.string().nullable(),
  ukc_group: z.string().nullable(),
  breed_type: BreedTypeSchema,
  is_mix_breed: z.boolean().default(false),
  parent_breeds: z.array(z.string()).nullable(),
  
  // Size
  size_category: SizeCategorySchema,
  
  // Weight (lbs)
  weight_min_lbs: z.number().positive().nullable(),
  weight_max_lbs: z.number().positive().nullable(),
  weight_male_min_lbs: z.number().positive().nullable(),
  weight_male_max_lbs: z.number().positive().nullable(),
  weight_female_min_lbs: z.number().positive().nullable(),
  weight_female_max_lbs: z.number().positive().nullable(),
  
  // Height (inches)
  height_min_inches: z.number().positive().nullable(),
  height_max_inches: z.number().positive().nullable(),
  height_male_min_inches: z.number().positive().nullable(),
  height_male_max_inches: z.number().positive().nullable(),
  height_female_min_inches: z.number().positive().nullable(),
  height_female_max_inches: z.number().positive().nullable(),
  
  // Lifespan
  lifespan_min_years: z.number().int().positive().nullable(),
  lifespan_max_years: z.number().int().positive().nullable(),
  
  // Coat
  coat_type: CoatTypeSchema,
  coat_length: CoatLengthSchema,
  coat_texture: CoatTextureSchema,
  coat_colors: z.array(z.string()).nullable(),
  hypoallergenic: z.boolean().nullable(),
  
  // Ratings - Temperament/Social
  rating_affectionate_with_family: RatingSchema,
  rating_good_with_children: RatingSchema,
  rating_good_with_other_dogs: RatingSchema,
  rating_good_with_cats: RatingSchema,
  rating_good_with_strangers: RatingSchema,
  rating_playfulness: RatingSchema,
  rating_family_dog: RatingSchema,
  
  // Ratings - Behavior
  rating_barking_level: RatingSchema,
  rating_prey_drive: RatingSchema,
  rating_wanderlust: RatingSchema,
  rating_mouthiness: RatingSchema,
  rating_watchdog_instinct: RatingSchema,
  rating_territorial: RatingSchema,
  rating_intensity: RatingSchema,
  
  // Ratings - Training/Intelligence
  rating_trainability: RatingSchema,
  rating_intelligence: RatingSchema,
  rating_mental_stimulation_needs: RatingSchema,
  
  // Ratings - Care Requirements
  rating_exercise_needs: RatingSchema,
  rating_energy_level: RatingSchema,
  rating_grooming_needs: RatingSchema,
  rating_shedding_level: RatingSchema,
  rating_drooling_level: RatingSchema,
  rating_general_health: RatingSchema,
  rating_obesity_tendency: RatingSchema,
  rating_stinkiness: RatingSchema,
  
  // Ratings - Adaptability
  rating_apartment_suitability: RatingSchema,
  rating_tolerates_being_alone: RatingSchema,
  rating_cold_weather_tolerance: RatingSchema,
  rating_hot_weather_tolerance: RatingSchema,
  rating_sensitivity_level: RatingSchema,
  rating_good_for_novice_owners: RatingSchema,
  rating_office_friendly: RatingSchema,
  rating_sleeping_needs: RatingSchema,
  
  // Ratings - Composite scores
  rating_overall_adaptability: RatingSchema,
  rating_overall_friendliness: RatingSchema,
  rating_overall_health_grooming: RatingSchema,
  rating_overall_trainability: RatingSchema,
  
  // Ratings - Community
  community_rating: RatingSchema,
  
  // Text Descriptions
  description_short: z.string().nullable(),
  description_full: z.string().nullable(),
  text_history: z.string().nullable(),
  text_temperament: z.string().nullable(),
  text_appearance: z.string().nullable(),
  text_health: z.string().nullable(),
  text_grooming: z.string().nullable(),
  text_exercise: z.string().nullable(),
  text_training: z.string().nullable(),
  text_nutrition: z.string().nullable(),
  text_children_pets: z.string().nullable(),
  text_living_needs: z.string().nullable(),
  
  // Structured text
  highlights: z.array(z.string()).nullable(),
  personality_traits: z.array(z.string()).nullable(),
  common_health_issues: z.array(z.string()).nullable(),
  recommended_tests: z.array(z.string()).nullable(),
  
  // Origin and Purpose
  country_of_origin: z.string().nullable(),
  origin_regions: z.array(z.string()).nullable(),
  date_of_origin: z.string().nullable(),
  original_purpose: z.string().nullable(),
  bred_for: z.array(z.string()).nullable(),
  ancestry: z.string().nullable(),
  
  // Physical Standard
  physical_standard: PhysicalStandardSchema,
  general_appearance: z.string().nullable(),
  
  // Capability Flags
  capability_service_dog: z.boolean().nullable(),
  capability_therapy_dog: z.boolean().nullable(),
  capability_search_rescue: z.boolean().nullable(),
  capability_scent_detection: z.boolean().nullable(),
  capability_guard_dog: z.boolean().nullable(),
  capability_herding: z.boolean().nullable(),
  capability_hunting: z.boolean().nullable(),
  capability_draft_work: z.boolean().nullable(),
  capability_maritime_work: z.boolean().nullable(),
  capability_military_history: z.boolean().nullable(),
  
  // Care Specifics
  exercise_minutes_per_day: z.number().int().positive().nullable(),
  exercise_miles_per_week: z.number().positive().nullable(),
  exercise_time_text: z.string().nullable(),
  favorite_activities: z.array(z.string()).nullable(),
  brushing_frequency: z.string().nullable(),
  needs_professional_grooming: z.boolean().nullable(),
  cups_per_day: z.number().positive().nullable(),
  daily_food_cost_min: z.number().positive().nullable(),
  daily_food_cost_max: z.number().positive().nullable(),
  monthly_food_cost_min: z.number().positive().nullable(),
  monthly_food_cost_max: z.number().positive().nullable(),
  price_range_min: z.number().int().positive().nullable(),
  price_range_max: z.number().int().positive().nullable(),
  popularity_rank: z.number().int().positive().nullable(),
  popularity_level: z.number().int().min(1).max(5).nullable(),
  
  // Breeding info
  litter_size_min: z.number().int().positive().nullable(),
  litter_size_max: z.number().int().positive().nullable(),
  pregnancy_duration_days: z.number().int().positive().nullable(),
  
  // Additional physical traits
  eye_colors: z.array(z.string()).nullable(),
  nose_colors: z.array(z.string()).nullable(),
  bite_strength_psi: z.number().int().positive().nullable(),
  growth_chart: z.any().nullable(), // JSON structure for growth by month
  
  // Additional ratings
  rating_weight_gain_tendency: z.number().int().min(1).max(5).nullable(),
  
  // Lifestyle & Status
  is_vulnerable_breed: z.boolean().nullable(),
  living_environment: z.string().nullable(), // Legacy field: "town", "country", "either" (kept for reference)
  
  // Normalized living environment fields
  living_suitable_urban: z.boolean().nullable(),    // Can live in urban/apartment environment
  living_suitable_suburban: z.boolean().nullable(), // Can live in suburban environment with yard
  living_suitable_rural: z.boolean().nullable(),    // Can live in rural/country environment
  living_ideal_urban: z.boolean().nullable(),       // Urban/apartment is ideal for this breed
  living_ideal_suburban: z.boolean().nullable(),    // Suburban is ideal for this breed
  living_ideal_rural: z.boolean().nullable(),       // Rural/country is ideal for this breed
  living_environment_source: z.enum(['parsed', 'inferred_from_ratings', 'manual']).nullable(),
  
  // Resources & Links
  health_statement_url: z.string().nullable(),
  rescue_groups: z.string().nullable(),
  breed_organizations: z.string().nullable(),
  buyer_considerations: z.string().nullable(),
  kennel_club_recognition: z.array(z.string()).nullable(),
  
  // Additional text content
  text_bite_risk: z.string().nullable(),
  
  // Media and Metadata
  images: z.array(ImageSchema).nullable(),
  related_breeds: z.array(z.string()).nullable(),
  sources: z.array(SourceReferenceSchema).nullable(),
  source_confidence: SourceConfidenceSchema,
  
  // Timestamps
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

export const BreedArraySchema = z.array(BreedSchema);

// ============================================================================
// Breed Name Mapping Schema
// ============================================================================

export const MatchMethodSchema = z.enum([
  "exact",
  "alias",
  "token",
  "ai",
  "manual"
]);

export const AIReviewStatusSchema = z.enum([
  "pending",
  "reviewed",
  "confirmed",
  "rejected"
]).nullable();

export const BreedNameMappingSchema = z.object({
  id: z.number().int().positive().optional(),
  canonical_id: z.string().min(1),
  source_table: z.string().min(1),
  source_id: z.number().int().positive(),
  original_name: z.string().min(1),
  normalized_name: z.string().min(1),
  match_method: MatchMethodSchema,
  match_confidence: z.number().min(0).max(1).nullable(),
  matched_to_name: z.string().nullable(),
  ai_review_status: AIReviewStatusSchema,
  ai_response: z.string().nullable(),
  manual_override: z.boolean().default(false),
  override_by: z.string().nullable(),
  override_reason: z.string().nullable(),
  created_at: z.string().datetime().optional(),
  updated_at: z.string().datetime().optional(),
});

export const BreedNameMappingArraySchema = z.array(BreedNameMappingSchema);

// ============================================================================
// AI Merge Input Schema (for GPT-4o)
// ============================================================================

export const SourceRowSchema = z.object({
  source_table: z.string(),
  source_id: z.number(),
  source_url: z.string().optional(),
  data: z.record(z.unknown()),
});

export const MergeInputSchema = z.object({
  canonical_id: z.string(),
  canonical_name: z.string(),
  source_rows: z.array(SourceRowSchema),
});

// ============================================================================
// Type Exports
// ============================================================================

export type Rating = z.infer<typeof RatingSchema>;
export type SizeCategory = z.infer<typeof SizeCategorySchema>;
export type CoatLength = z.infer<typeof CoatLengthSchema>;
export type CoatTypeValue = z.infer<typeof CoatTypeValueSchema>;
export type CoatType = z.infer<typeof CoatTypeSchema>;
export type CoatTextureValue = z.infer<typeof CoatTextureValueSchema>;
export type CoatTexture = z.infer<typeof CoatTextureSchema>;
export type BreedType = z.infer<typeof BreedTypeSchema>;
export type Image = z.infer<typeof ImageSchema>;
export type SourceReference = z.infer<typeof SourceReferenceSchema>;
export type PhysicalStandard = z.infer<typeof PhysicalStandardSchema>;
export type SourceConfidence = z.infer<typeof SourceConfidenceSchema>;
export type Breed = z.infer<typeof BreedSchema>;
export type MatchMethod = z.infer<typeof MatchMethodSchema>;
export type AIReviewStatus = z.infer<typeof AIReviewStatusSchema>;
export type BreedNameMapping = z.infer<typeof BreedNameMappingSchema>;
export type SourceRow = z.infer<typeof SourceRowSchema>;
export type MergeInput = z.infer<typeof MergeInputSchema>;

// ============================================================================
// Helper function to create a slug from a name
// ============================================================================

export function createSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[''`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ============================================================================
// Default/empty breed for initialization
// ============================================================================

export const emptyBreed: Partial<Breed> = {
  slug: '',
  canonical_name: '',
  alternate_names: null,
  breed_group: null,
  akc_group: null,
  fci_group: null,
  ukc_group: null,
  breed_type: null,
  is_mix_breed: false,
  parent_breeds: null,
  size_category: null,
  weight_min_lbs: null,
  weight_max_lbs: null,
  weight_male_min_lbs: null,
  weight_male_max_lbs: null,
  weight_female_min_lbs: null,
  weight_female_max_lbs: null,
  height_min_inches: null,
  height_max_inches: null,
  height_male_min_inches: null,
  height_male_max_inches: null,
  height_female_min_inches: null,
  height_female_max_inches: null,
  lifespan_min_years: null,
  lifespan_max_years: null,
  coat_type: null,
  coat_length: null,
  coat_texture: null,
  coat_colors: null,
  hypoallergenic: null,
  rating_affectionate_with_family: null,
  rating_good_with_children: null,
  rating_good_with_other_dogs: null,
  rating_good_with_cats: null,
  rating_good_with_strangers: null,
  rating_playfulness: null,
  rating_family_dog: null,
  rating_barking_level: null,
  rating_prey_drive: null,
  rating_wanderlust: null,
  rating_mouthiness: null,
  rating_watchdog_instinct: null,
  rating_territorial: null,
  rating_intensity: null,
  rating_trainability: null,
  rating_intelligence: null,
  rating_mental_stimulation_needs: null,
  rating_exercise_needs: null,
  rating_energy_level: null,
  rating_grooming_needs: null,
  rating_shedding_level: null,
  rating_drooling_level: null,
  rating_general_health: null,
  rating_obesity_tendency: null,
  rating_stinkiness: null,
  rating_apartment_suitability: null,
  rating_tolerates_being_alone: null,
  rating_cold_weather_tolerance: null,
  rating_hot_weather_tolerance: null,
  rating_sensitivity_level: null,
  rating_good_for_novice_owners: null,
  rating_office_friendly: null,
  rating_sleeping_needs: null,
  rating_overall_adaptability: null,
  rating_overall_friendliness: null,
  rating_overall_health_grooming: null,
  rating_overall_trainability: null,
  community_rating: null,
  description_short: null,
  description_full: null,
  text_history: null,
  text_temperament: null,
  text_appearance: null,
  text_health: null,
  text_grooming: null,
  text_exercise: null,
  text_training: null,
  text_nutrition: null,
  text_children_pets: null,
  text_living_needs: null,
  highlights: null,
  personality_traits: null,
  common_health_issues: null,
  recommended_tests: null,
  country_of_origin: null,
  origin_regions: null,
  date_of_origin: null,
  original_purpose: null,
  bred_for: null,
  ancestry: null,
  physical_standard: null,
  general_appearance: null,
  capability_service_dog: null,
  capability_therapy_dog: null,
  capability_search_rescue: null,
  capability_scent_detection: null,
  capability_guard_dog: null,
  capability_herding: null,
  capability_hunting: null,
  capability_draft_work: null,
  capability_maritime_work: null,
  capability_military_history: null,
  exercise_minutes_per_day: null,
  exercise_miles_per_week: null,
  exercise_time_text: null,
  favorite_activities: null,
  brushing_frequency: null,
  needs_professional_grooming: null,
  cups_per_day: null,
  daily_food_cost_min: null,
  daily_food_cost_max: null,
  monthly_food_cost_min: null,
  monthly_food_cost_max: null,
  price_range_min: null,
  price_range_max: null,
  popularity_rank: null,
  popularity_level: null,
  litter_size_min: null,
  litter_size_max: null,
  pregnancy_duration_days: null,
  eye_colors: null,
  nose_colors: null,
  bite_strength_psi: null,
  growth_chart: null,
  rating_weight_gain_tendency: null,
  is_vulnerable_breed: null,
  living_environment: null,
  living_suitable_urban: null,
  living_suitable_suburban: null,
  living_suitable_rural: null,
  living_ideal_urban: null,
  living_ideal_suburban: null,
  living_ideal_rural: null,
  living_environment_source: null,
  health_statement_url: null,
  rescue_groups: null,
  breed_organizations: null,
  buyer_considerations: null,
  kennel_club_recognition: null,
  text_bite_risk: null,
  images: null,
  related_breeds: null,
  sources: null,
  source_confidence: null,
};