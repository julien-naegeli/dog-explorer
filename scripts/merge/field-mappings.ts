/**
 * Field Mappings: Source Tables → Unified Breeds Schema
 * 
 * This file defines the complete mapping from each source table's columns
 * to the unified breeds table columns. Used by the AI merge script.
 */

// =============================================================================
// DOGELL_BREEDS MAPPINGS (120 columns → unified)
// =============================================================================

export const DOGELL_FIELD_MAPPINGS = {
  // Identity
  original_name: 'canonical_name',
  common_names_aliases: 'alternate_names',
  
  // Classification
  group: 'breed_group',
  akc_classification: 'akc_group',
  fci_classification: 'fci_group',
  kennel_club_recognition: 'kennel_club_recognition',
  breed_classification: 'breed_type',
  breed_type: 'breed_type',
  parent_breeds: 'parent_breeds',
  
  // Size & Physical
  size_classification: 'size_category',
  average_weight: 'weight_min_lbs / weight_max_lbs',
  weight_statistics: 'weight_min_lbs / weight_max_lbs',
  average_height: 'height_min_inches / height_max_inches',
  height: 'height_min_inches / height_max_inches',
  average_lifespan: 'lifespan_min_years / lifespan_max_years',
  
  // Coat
  coat_characteristics: 'coat_type',
  coat_colors: 'coat_colors',
  hypoallergenic: 'hypoallergenic',
  
  // Ratings (dogell has both text and _rating versions)
  affection_level_rating: 'rating_affectionate_with_family',
  child_compatibility_rating: 'rating_good_with_children',
  dog_friendly_rating: 'rating_good_with_other_dogs',
  cat_friendly_rating: 'rating_good_with_cats',
  stranger_friendly_rating: 'rating_good_with_strangers',
  senior_citizens_friendly_rating: 'rating_good_with_strangers', // secondary use
  playful_nature_rating: 'rating_playfulness',
  barking_frequency_rating: 'rating_barking_level',
  prey_drive_rating: 'rating_prey_drive',
  impulse_to_wander_or_roam_rating: 'rating_wanderlust',
  mouthing_tendency_rating: 'rating_mouthiness',
  watchdog_rating_rating: 'rating_watchdog_instinct',
  territorial_protection_rating: 'rating_territorial',
  training_difficulty_rating: 'rating_trainability', // Note: inverse scale
  intelligence_rating_rating: 'rating_intelligence',
  activity_requirement_exercise_need_rating: 'rating_exercise_needs',
  energy_rating_rating: 'rating_energy_level',
  grooming_requirements_rating: 'rating_grooming_needs',
  shedding_level_rating: 'rating_shedding_level',
  drooling_tendency_rating: 'rating_drooling_level',
  health_concerns_rating: 'rating_general_health', // Note: inverse scale
  apartment_adaptability_rating: 'rating_apartment_suitability',
  alone_time_tolerance_rating: 'rating_tolerates_being_alone',
  sensitivity_level_rating: 'rating_sensitivity_level',
  lifestyle_adaptability_rating: 'rating_overall_adaptability',
  social_needs_rating: 'rating_overall_friendliness',
  pet_compatibility_rating: 'rating_good_with_cats', // secondary use
  obesity_tendency_rating: 'rating_obesity_tendency',
  sleeping_need_rating: 'rating_sleeping_needs',
  user_ratings_rating: 'community_rating',
  
  // Boolean capabilities
  good_for_first_time_owners_boolean: 'rating_good_for_novice_owners',
  office_friendly_boolean: 'rating_office_friendly',
  service_dog_capability_boolean: 'capability_service_dog',
  therapy_work_suitability_boolean: 'capability_therapy_dog',
  search_rescue_potential_boolean: 'capability_search_rescue',
  scent_detection_ability_boolean: 'capability_scent_detection',
  draft_work_capability_boolean: 'capability_draft_work',
  maritime_work_ability_boolean: 'capability_maritime_work',
  military_service_background_boolean: 'capability_military_history',
  allergy_friendliness_boolean: 'hypoallergenic',
  
  // Text descriptions
  personality_traits: 'personality_traits',
  health_problems: 'common_health_issues',
  health_concerns: 'text_health',
  grooming_requirements: 'text_grooming',
  bite_risk_assessment: 'text_bite_risk',
  climate_tolerance: 'text_living_needs', // Incorporate into living needs
  
  // Origin
  origin: 'country_of_origin',
  
  // Breeding
  puppy_litter_size: 'litter_size_min / litter_size_max',
  pregnancy_duration: 'pregnancy_duration_days',
  breeding_frequency: null, // Not in unified schema yet
  
  // Physical
  bite_strength_rating_numeric: 'bite_strength_psi',
  stinkiness_rating: 'rating_stinkiness', // Parse "Medium ⏺" to 1-5
  
  // Cost/Availability
  price_range: 'price_range_min / price_range_max',
  food_consumption: 'cups_per_day', // Parse "3 to 4 cups" to number
  availability_rating: null, // Not critical
  vet_care_frequency: null, // Not in unified schema
  
  // Misc
  popularity_rank: 'popularity_rank',
  reviews: null, // User reviews - not structured
};

// =============================================================================
// AKC_BREEDS MAPPINGS (39 columns → unified)
// =============================================================================

export const AKC_FIELD_MAPPINGS = {
  // Identity
  original_name: 'canonical_name',
  
  // Classification
  group: 'akc_group',
  
  // Coat
  coat_type: 'coat_type',
  coat_length: 'coat_length',
  
  // Ratings
  affectionate_with_family: 'rating_affectionate_with_family',
  good_with_young_children: 'rating_good_with_children',
  good_with_other_dogs: 'rating_good_with_other_dogs',
  shedding_level: 'rating_shedding_level',
  coat_grooming_frequency: 'rating_grooming_needs',
  drooling_level: 'rating_drooling_level',
  openness_to_strangers: 'rating_good_with_strangers',
  playfulness_level: 'rating_playfulness',
  watchdog_protective_nature: 'rating_watchdog_instinct',
  adaptability_level: 'rating_overall_adaptability',
  trainability_level: 'rating_trainability',
  energy_level: 'rating_energy_level',
  barking_level: 'rating_barking_level',
  mental_stimulation_needs: 'rating_mental_stimulation_needs',
  
  // Text descriptions
  about_the_breed: 'description_full',
  health_info: 'text_health',
  nutrition_info: 'text_nutrition',
  grooming_info: 'text_grooming',
  exercise_info: 'text_exercise',
  training_info: 'text_training',
  health_description: 'text_health',
  nutrition_description: 'text_nutrition',
  grooming_description: 'text_grooming',
  exercise_description: 'text_exercise',
  training_description: 'text_training',
  
  // Health
  recommended_tests: 'recommended_tests',
  health_statement_link: 'health_statement_url',
  
  // Related
  related_breeds: 'related_breeds',
};

// =============================================================================
// CHEWY_BREEDS MAPPINGS (41 columns → unified)
// =============================================================================

export const CHEWY_FIELD_MAPPINGS = {
  // Identity
  original_name: 'canonical_name',
  
  // Physical
  weight: 'weight_min_lbs / weight_max_lbs',
  height: 'height_min_inches / height_max_inches',
  life_expectancy: 'lifespan_min_years / lifespan_max_years',
  coat_color: 'coat_colors',
  
  // Ratings
  maintenance_level: 'rating_overall_health_grooming',
  friendliness: 'rating_overall_friendliness',
  exercise_needs: 'rating_exercise_needs',
  health_issues: 'rating_general_health', // Note: inverse
  grooming_needs: 'rating_grooming_needs',
  training_needs: 'rating_trainability',
  shedding_level: 'rating_shedding_level',
  playfulness: 'rating_playfulness',
  energy_level: 'rating_energy_level',
  good_for_apartments: 'rating_apartment_suitability',
  cold_weather_tolerance: 'rating_cold_weather_tolerance',
  hot_weather_tolerance: 'rating_hot_weather_tolerance',
  good_for_first_time_owners: 'rating_good_for_novice_owners',
  good_with_kids: 'rating_good_with_children',
  good_with_cats: 'rating_good_with_cats',
  good_with_dogs: 'rating_good_with_other_dogs',
  
  // Text descriptions
  temperament: 'personality_traits',
  characteristics: 'description_short',
  appearance: 'text_appearance',
  temperament_description: 'text_temperament',
  care_grooming: 'text_grooming',
  health_description: 'text_health',
  exercise_description: 'text_exercise',
  training_description: 'text_training',
  history: 'text_history',
  nutrition: 'text_nutrition',
  
  // Related
  related_breeds: 'related_breeds',
};

// =============================================================================
// DOGTIME_BREEDS MAPPINGS (74 columns → unified)
// =============================================================================

export const DOGTIME_FIELD_MAPPINGS = {
  // Identity
  original_name: 'canonical_name',
  also_known_as: 'alternate_names',
  
  // Classification
  breed_group: 'breed_group',
  origin: 'country_of_origin',
  is_mix_breed: 'is_mix_breed',
  parent_breeds: 'parent_breeds',
  
  // Physical
  weight_min: 'weight_min_lbs',
  weight_max: 'weight_max_lbs',
  height_min: 'height_min_inches',
  height_max: 'height_max_inches',
  lifespan_min: 'lifespan_min_years',
  lifespan_max: 'lifespan_max_years',
  size: 'size_category',
  
  // Ratings
  adaptability: 'rating_overall_adaptability',
  adapts_well_to_apartment_living: 'rating_apartment_suitability',
  all_around_friendliness: 'rating_overall_friendliness',
  best_family_dogs: 'rating_family_dog',
  dog_friendly: 'rating_good_with_other_dogs',
  drooling_potential: 'rating_drooling_level',
  easy_to_groom: 'rating_grooming_needs', // Note: inverse
  easy_to_train: 'rating_trainability',
  exercise_needs: 'rating_exercise_needs',
  friendly_toward_strangers: 'rating_good_with_strangers',
  general_health: 'rating_general_health',
  good_for_novice_dog_owners: 'rating_good_for_novice_owners',
  health_and_grooming_needs: 'rating_overall_health_grooming',
  high_energy_level: 'rating_energy_level',
  intelligence: 'rating_intelligence',
  intensity: 'rating_intensity',
  kid_friendly: 'rating_good_with_children',
  potential_for_mouthiness: 'rating_mouthiness',
  potential_for_playfulness: 'rating_playfulness',
  potential_for_weight_gain: 'rating_weight_gain_tendency',
  prey_drive: 'rating_prey_drive',
  sensitivity_level: 'rating_sensitivity_level',
  shedding: 'rating_shedding_level',
  tendency_to_bark_or_howl: 'rating_barking_level',
  tolerates_being_alone: 'rating_tolerates_being_alone',
  tolerates_cold_weather: 'rating_cold_weather_tolerance',
  tolerates_hot_weather: 'rating_hot_weather_tolerance',
  trainability: 'rating_overall_trainability',
  wanderlust_potential: 'rating_wanderlust',
  
  // Text descriptions
  description: 'description_short',
  overview: 'description_full',
  history: 'text_history',
  size_description: 'text_appearance',
  personality: 'text_temperament',
  care: 'text_grooming',
  coat_color_and_grooming: 'text_grooming',
  children_and_other_pets: 'text_children_pets',
  health_summary: 'text_health',
  behavioral_traits: 'personality_traits',
  temperament_description: 'text_temperament',
  training_tips: 'text_training',
  training_socialization_description: 'text_training',
  coat_description: 'text_appearance',
  feeding: 'text_nutrition',
  
  // Arrays
  highlights: 'highlights',
  highlights_list: 'highlights',
  
  // Resources
  rescue_groups: 'rescue_groups',
  breed_organizations: 'breed_organizations',
  
  // FAQ
  quick_facts: 'quick_facts',
  faq_content: 'faq_content',
};

// =============================================================================
// GOODDOG_BREEDS MAPPINGS (51 columns → unified)
// =============================================================================

export const GOODDOG_FIELD_MAPPINGS = {
  // Identity
  original_name: 'canonical_name',
  
  // Physical
  lifespan_years_min: 'lifespan_min_years',
  lifespan_years_max: 'lifespan_max_years',
  height: 'height_min_inches / height_max_inches',
  size: 'size_category',
  
  // Coat
  colors: 'coat_colors',
  coat_texture: 'coat_texture',
  coat_type: 'coat_type',
  coat_length: 'coat_length',
  
  // Ratings
  affectionate_with_family: 'rating_affectionate_with_family',
  watchdog_level: 'rating_watchdog_instinct',
  playfulness: 'rating_playfulness',
  adaptability: 'rating_overall_adaptability',
  social_needs: 'rating_overall_friendliness',
  intelligence: 'rating_intelligence',
  good_with_dogs: 'rating_good_with_other_dogs',
  good_with_kids: 'rating_good_with_children',
  good_with_pets: 'rating_good_with_cats',
  good_with_strangers: 'rating_good_with_strangers',
  good_service_dog: 'capability_service_dog', // Convert rating to boolean
  good_for_apartments: 'rating_apartment_suitability',
  barking_level: 'rating_barking_level',
  trainability: 'rating_trainability',
  exercise_needs: 'rating_exercise_needs',
  mental_exercise_needs: 'rating_mental_stimulation_needs',
  grooming_needs: 'rating_grooming_needs',
  drooling_level: 'rating_drooling_level',
  popularity_level: 'popularity_rank', // Normalize to rank
  
  // Exercise
  exercise_time: 'exercise_time_text',
  favorite_activities: 'favorite_activities',
  
  // Grooming
  brushing_frequency: 'brushing_frequency',
  needs_professional_grooming: 'needs_professional_grooming',
  
  // Health
  health_issues: 'common_health_issues',
  
  // Origin
  bred_for: 'bred_for',
  country_of_origin: 'country_of_origin',
  
  // Text descriptions
  temperament_list: 'personality_traits',
  appearance: 'text_appearance',
  grooming: 'text_grooming',
  exercise: 'text_exercise',
  training: 'text_training',
  diet_and_nutrition: 'text_nutrition',
  health_issues_details: 'text_health',
  history: 'text_history',
  
  // Related
  related_breeds: 'related_breeds',
};

// =============================================================================
// KENNELCLUBUK_BREEDS MAPPINGS (42 columns → unified)
// =============================================================================

export const KENNELCLUBUK_FIELD_MAPPINGS = {
  // Identity
  original_name: 'canonical_name',
  
  // Classification
  group: 'breed_group',
  breed_category: 'breed_type',
  
  // Physical
  size: 'size_category',
  lifespan: 'lifespan_min_years / lifespan_max_years',
  
  // Coat
  coat_length: 'coat_length',
  coat: 'coat_type',
  colours: 'coat_colors', // British spelling
  colour: 'coat_colors',
  colors: 'coat_colors',
  sheds: 'rating_shedding_level', // Convert text to rating
  
  // Exercise
  exercise: 'exercise_time_text',
  
  // Grooming
  grooming: 'text_grooming',
  
  // Text descriptions
  about: 'description_full',
  breed_tagline: 'description_short',
  characteristics: 'personality_traits',
  temperament: 'text_temperament',
  general_appearance: 'general_appearance',
  
  // Physical standard (all go into physical_standard JSONB)
  head_and_skull: 'physical_standard.head_and_skull',
  eyes: 'physical_standard.eyes',
  ears: 'physical_standard.ears',
  mouth: 'physical_standard.mouth',
  neck: 'physical_standard.neck',
  forequarters: 'physical_standard.forequarters',
  body: 'physical_standard.body',
  hindquarters: 'physical_standard.hindquarters',
  feet: 'physical_standard.feet',
  tail: 'physical_standard.tail',
  gait_movement: 'physical_standard.gait_movement',
  size_standard: 'physical_standard.size_standard',
  faults: 'physical_standard.faults',
  note: 'physical_standard.note',
  
  // Living conditions
  vulnerable_native_breed: 'is_vulnerable_breed',
  town_or_country: 'living_environment',
  size_of_home: 'text_living_needs',
  size_of_garden: 'text_living_needs',
  
  // Notes
  prospective_buyer_note: 'buyer_considerations',
};

// =============================================================================
// WAGWALKING_BREEDS MAPPINGS (48 columns → unified)
// =============================================================================

export const WAGWALKING_FIELD_MAPPINGS = {
  // Identity
  original_name: 'canonical_name',
  
  // Physical - detailed measurements
  weight_range: 'weight_min_lbs / weight_max_lbs',
  height_range: 'height_min_inches / height_max_inches',
  weight: 'weight_min_lbs / weight_max_lbs',
  height: 'height_min_inches / height_max_inches',
  male_height: 'height_male_min_inches / height_male_max_inches',
  male_weight: 'weight_male_min_lbs / weight_male_max_lbs',
  female_height: 'height_female_min_inches / height_female_max_inches',
  female_weight: 'weight_female_min_lbs / weight_female_max_lbs',
  lifespan: 'lifespan_min_years / lifespan_max_years',
  
  // Coat
  coat_colors: 'coat_colors',
  coat_texture: 'coat_texture',
  coat_length: 'coat_length',
  coat_density: 'coat_type',
  
  // Physical attributes
  eye_colors: 'eye_colors',
  nose_colors: 'nose_colors',
  
  // Exercise
  activity_level: 'rating_energy_level',
  walk_mileage_per_week: 'exercise_miles_per_week',
  activity_minutes_per_day: 'exercise_minutes_per_day',
  
  // Grooming
  brushes: 'physical_standard.grooming_tools',
  brushing_frequency: 'brushing_frequency',
  
  // Origin
  origin_regions: 'origin_regions',
  purpose: 'original_purpose',
  date_of_origin: 'date_of_origin',
  ancestry: 'ancestry',
  
  // Cost
  cups_per_day: 'cups_per_day',
  daily_cost_min: 'daily_food_cost_min',
  daily_cost_max: 'daily_food_cost_max',
  monthly_cost_min: 'monthly_food_cost_min',
  monthly_cost_max: 'monthly_food_cost_max',
  food_consumption: 'cups_per_day', // Backup
  
  // Health
  health_risks: 'common_health_issues',
  
  // Mix breeds
  mix_of: 'parent_breeds',
  
  // Text descriptions
  breed_overview: 'description_full',
  breed_history: 'text_history',
  breed_appearance: 'text_appearance',
  temperament: 'text_temperament',
  activity_requirements: 'text_exercise',
  
  // Growth
  growth_by_month: 'growth_chart',
  
  // Similar breeds
  similar_maintenance_breeds: 'related_breeds',
  similarly_sized_breeds: 'related_breeds',
  
  // Breeders
  top_breeders: 'recommended_breeders',
};


// =============================================================================
// UNIFIED SCHEMA - All available columns
// =============================================================================

export const UNIFIED_BREEDS_COLUMNS = [
  // Identity
  'id', 'slug', 'canonical_name', 'alternate_names',
  
  // Classification
  'breed_group', 'akc_group', 'fci_group', 'ukc_group', 'breed_type',
  'is_mix_breed', 'parent_breeds',
  
  // Size/Weight/Height
  'size_category',
  'weight_min_lbs', 'weight_max_lbs',
  'weight_male_min_lbs', 'weight_male_max_lbs',
  'weight_female_min_lbs', 'weight_female_max_lbs',
  'height_min_inches', 'height_max_inches',
  'height_male_min_inches', 'height_male_max_inches',
  'height_female_min_inches', 'height_female_max_inches',
  'lifespan_min_years', 'lifespan_max_years',
  
  // Coat
  'coat_type', 'coat_length', 'coat_texture', 'coat_colors', 'hypoallergenic',
  
  // Ratings (1-5 scale) - 40+ ratings
  'rating_affectionate_with_family',
  'rating_good_with_children',
  'rating_good_with_other_dogs',
  'rating_good_with_cats',
  'rating_good_with_strangers',
  'rating_playfulness',
  'rating_barking_level',
  'rating_prey_drive',
  'rating_wanderlust',
  'rating_mouthiness',
  'rating_watchdog_instinct',
  'rating_territorial',
  'rating_trainability',
  'rating_intelligence',
  'rating_mental_stimulation_needs',
  'rating_exercise_needs',
  'rating_energy_level',
  'rating_grooming_needs',
  'rating_shedding_level',
  'rating_drooling_level',
  'rating_general_health',
  'rating_apartment_suitability',
  'rating_tolerates_being_alone',
  'rating_cold_weather_tolerance',
  'rating_hot_weather_tolerance',
  'rating_sensitivity_level',
  'rating_good_for_novice_owners',
  'rating_overall_adaptability',
  'rating_overall_friendliness',
  'rating_overall_health_grooming',
  'rating_overall_trainability',
  'rating_obesity_tendency',
  'rating_sleeping_needs',
  'rating_intensity',
  'rating_family_dog',
  'rating_weight_gain_tendency',
  'rating_office_friendly',
  'rating_stinkiness',
  'community_rating',
  
  // Text descriptions
  'description_short', 'description_full',
  'text_history', 'text_temperament', 'text_appearance', 'text_health',
  'text_grooming', 'text_exercise', 'text_training', 'text_nutrition',
  'text_children_pets', 'text_living_needs', 'text_bite_risk',
  
  // Arrays
  'highlights', 'personality_traits', 'common_health_issues', 'recommended_tests',
  'quick_facts',
  
  // Origin
  'country_of_origin', 'origin_regions', 'date_of_origin',
  'original_purpose', 'bred_for', 'ancestry',
  
  // Physical
  'physical_standard', 'general_appearance',
  'eye_colors', 'nose_colors', 'bite_strength_psi',
  
  // Capabilities
  'capability_service_dog', 'capability_therapy_dog', 'capability_search_rescue',
  'capability_scent_detection', 'capability_guard_dog', 'capability_herding',
  'capability_hunting', 'capability_draft_work', 'capability_maritime_work',
  'capability_military_history',
  
  // Exercise
  'exercise_minutes_per_day', 'exercise_miles_per_week', 'exercise_time_text',
  'favorite_activities', 'brushing_frequency', 'needs_professional_grooming',
  
  // Breeding
  'litter_size_min', 'litter_size_max', 'pregnancy_duration_days',
  
  // Food/Cost
  'cups_per_day', 'daily_food_cost_min', 'daily_food_cost_max',
  'monthly_food_cost_min', 'monthly_food_cost_max',
  
  // Price
  'price_range_min', 'price_range_max',
  
  // Popularity
  'popularity_rank',
  
  // Living
  'is_vulnerable_breed', 'living_environment',
  
  // Resources
  'health_statement_url', 'rescue_groups', 'breed_organizations',
  'recommended_breeders', 'buyer_considerations',
  
  // Growth
  'growth_chart',
  
  // FAQ
  'faq_content',
  
  // Recognition
  'kennel_club_recognition',
  
  // Media
  'images',
  
  // Related
  'related_breeds',
  
  // Sources
  'sources', 'source_confidence',
  
  // Meta
  'created_at', 'updated_at',
] as const;

export type UnifiedBreedColumn = typeof UNIFIED_BREEDS_COLUMNS[number];



