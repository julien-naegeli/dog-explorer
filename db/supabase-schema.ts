/**
 * Postgres database schema for Supabase using Drizzle ORM
 * Converted from SQLite schema
 */

import { pgTable, text, integer, real, boolean, serial, timestamp, jsonb } from 'drizzle-orm/pg-core';

// Main breeds table with normalized data
export const breeds = pgTable('breeds', {
  // Primary identification
  id: serial('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  name: text('name').notNull(),
  
  // Core traits (1-5 scale)
  exercise: integer('exercise'), // 1=low, 5=high energy
  shedding: integer('shedding'), // 1=minimal, 5=heavy
  grooming: integer('grooming'), // 1=minimal, 5=daily
  trainability: integer('trainability'), // 1=stubborn, 5=eager to please
  
  // Size and physical characteristics
  size: text('size'), // 'toy', 'small', 'small-medium', 'medium', 'medium-large', 'large', 'large-extra large', 'extra large'
  coat_length: text('coat_length'), // 'hairless', 'short', 'medium', 'long', 'double'
  
  // Additional Wagwalking fields
  purpose: text('purpose'), // "Sporting", "Companion", "Hunting", etc.
  origin_regions: text('origin_regions'), // Where the breed originated
  coat_texture: text('coat_texture'), // "straight", "curly", "wiry", etc.
  coat_density: text('coat_density'), // "normal", "dense", "sparse"
  brushing_frequency: text('brushing_frequency'), // "daily", "weekly", "monthly"
  
  // Weight ranges in pounds
  weight_male_min: integer('weight_male_min'),
  weight_male_max: integer('weight_male_max'),
  weight_female_min: integer('weight_female_min'),
  weight_female_max: integer('weight_female_max'),
  
  // Height ranges in inches
  height_male_min: integer('height_male_min'),
  height_male_max: integer('height_male_max'),
  height_female_min: integer('height_female_min'),
  height_female_max: integer('height_female_max'),
  
  // Exercise requirements
  walk_mileage_per_week: integer('walk_mileage_per_week'),
  activity_minutes_per_day: integer('activity_minutes_per_day'),
  
  // Lifespan in years
  life_expectancy_min: integer('life_expectancy_min'),
  life_expectancy_max: integer('life_expectancy_max'),
  
  // Breed classification
  breed_group: text('breed_group'), // 'Toy Group', 'Working Group', etc.
  
  // Images (JSON array of URLs)
  images: jsonb('images'), // JSON array
  
  // Data quality and source information
  source_count: integer('source_count'), // How many sources provided data
  confidence_score: real('confidence_score'), // 0-1 confidence in data quality
  needs_review: boolean('needs_review').default(false), // Manual review needed
  
  // Timestamps
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow()
});

// Health risks table (many-to-many with breeds)
export const healthRisks = pgTable('health_risks', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  condition: text('condition').notNull(),
  sources: jsonb('sources'), // JSON array of source names that mentioned this risk
  severity: text('severity'), // 'low', 'medium', 'high' if available
});

// Health tests table (many-to-many with breeds)
export const healthTests = pgTable('health_tests', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  test_name: text('test_name').notNull(),
  sources: jsonb('sources'), // JSON array of source names that recommended this test
  required: boolean('required'), // Whether this is a required test
});

// Source attribution table - tracks which sources contributed to each breed
export const breedSources = pgTable('breed_sources', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  source_name: text('source_name').notNull(), // 'akc', 'kennelclub_uk', etc.
  source_url: text('source_url'),
  data_quality: real('data_quality'), // 0-1 score for this source's data quality
  fields_provided: jsonb('fields_provided'), // JSON array of fields this source provided
});

// Breed aliases table - for name variations and search
export const breedAliases = pgTable('breed_aliases', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  alias_name: text('alias_name').notNull(),
  alias_type: text('alias_type'), // 'common_name', 'kennel_club', 'historical', etc.
});

// Breed relationships table - for mixes and related breeds
export const breedRelationships = pgTable('breed_relationships', {
  id: serial('id').primaryKey(),
  child_breed_id: integer('child_breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  parent_breed_id: integer('parent_breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  relationship_type: text('relationship_type').notNull(), // 'parent', 'related', 'similar'
  role: text('role'), // 'primary', 'secondary' for mixes
  confidence: real('confidence'), // 0-1 confidence in this relationship
  sources: jsonb('sources'), // JSON array of source names that provided this relationship
});

// Breed content table - for rich text descriptions
export const breedContent = pgTable('breed_content', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  content_type: text('content_type').notNull(), // 'overview', 'temperament', 'history', 'appearance', 'training', etc.
  content: text('content').notNull(),
  source_name: text('source_name').notNull(),
  source_url: text('source_url'),
});

// Breed standards table - for official UK Kennel Club breed standard sections
export const breedStandards = pgTable('breed_standards', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  section_name: text('section_name').notNull(), // 'General appearance', 'Characteristics', 'Temperament', etc.
  section_content: text('section_content').notNull(), // The actual standard text for this section
  source_url: text('source_url'), // Original KC UK page
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
});

// Conflict log table - track resolution decisions for debugging
export const conflictResolutions = pgTable('conflict_resolutions', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  field_name: text('field_name').notNull(),
  input_values: jsonb('input_values'), // JSON of conflicting values from sources
  resolved_value: text('resolved_value'),
  resolution_method: text('resolution_method'), // 'weighted_average', 'source_priority', etc.
  confidence: real('confidence'),
  created_at: timestamp('created_at').defaultNow()
});

// Extended breed data tables for additional Wagwalking fields

// Food and feeding information
export const breedFoodInfo = pgTable('breed_food_info', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  cups_per_day: text('cups_per_day'), // "1 cups", "2.5 cups", etc.
  daily_cost_min: real('daily_cost_min'), // Parsed from "$1.20 - $1.40" format
  daily_cost_max: real('daily_cost_max'),
  monthly_cost_min: real('monthly_cost_min'), // Parsed from "$34.00 - $45.00" format  
  monthly_cost_max: real('monthly_cost_max'),
  source_name: text('source_name').notNull(), // "wagwalking"
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow()
});

// Growth data by age milestones
export const breedGrowthData = pgTable('breed_growth_data', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  age_months: integer('age_months').notNull(), // 6, 12, 18, etc.
  male_height_inches: real('male_height_inches'),
  male_weight_lbs: real('male_weight_lbs'),
  female_height_inches: real('female_height_inches'),
  female_weight_lbs: real('female_weight_lbs'),
  source_name: text('source_name').notNull(),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow()
});

// Coat colors (many-to-many since breeds can have multiple colors)
export const breedCoatColors = pgTable('breed_coat_colors', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  color: text('color').notNull(), // "Black", "Brown", "White", etc.
  source_name: text('source_name').notNull(),
  created_at: timestamp('created_at').defaultNow()
});

// Eye colors (many-to-many)  
export const breedEyeColors = pgTable('breed_eye_colors', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  color: text('color').notNull(), // "Brown", "Blue", "Amber", etc.
  source_name: text('source_name').notNull(),
  created_at: timestamp('created_at').defaultNow()
});

// Nose colors (many-to-many)
export const breedNoseColors = pgTable('breed_nose_colors', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  color: text('color').notNull(), // "Black", "Brown", "Pink", etc.
  source_name: text('source_name').notNull(),
  created_at: timestamp('created_at').defaultNow()
});

// Grooming tools/brushes needed (many-to-many)
export const breedGroomingTools = pgTable('breed_grooming_tools', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  tool_name: text('tool_name').notNull(), // "Pin Brush", "Slicker Brush", "Nail Clipper", etc.
  source_name: text('source_name').notNull(),
  created_at: timestamp('created_at').defaultNow()
});

// Similar maintenance breeds (breeds with similar care requirements)
export const breedSimilarMaintenance = pgTable('breed_similar_maintenance', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  similar_breed_name: text('similar_breed_name').notNull(), // Name of the similar breed
  similarity_score: integer('similarity_score'), // 0-100 percentage similarity
  source_name: text('source_name').notNull(),
  created_at: timestamp('created_at').defaultNow()
});

// Similarly sized breeds (breeds with similar physical size)
export const breedSimilarSize = pgTable('breed_similar_size', {
  id: serial('id').primaryKey(),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  similar_breed_name: text('similar_breed_name').notNull(), // Name of the similar breed
  similarity_score: integer('similarity_score'), // 0-100 percentage similarity
  source_name: text('source_name').notNull(),
  created_at: timestamp('created_at').defaultNow()
});

// Source scraper tables
export const akcBreeds = pgTable('akc_breeds', {
  id: serial('id').primaryKey(),
  source_url: text('source_url').notNull(),
  original_name: text('original_name').notNull(),
  group: text('group'),
  description_ld: text('description_ld'),
  about_the_breed: text('about_the_breed'),
  health_info: text('health_info'),
  nutrition_info: text('nutrition_info'),
  grooming_info: text('grooming_info'),
  exercise_info: text('exercise_info'),
  training_info: text('training_info'),
  affectionate_with_family: text('affectionate_with_family'),
  good_with_young_children: text('good_with_young_children'),
  good_with_other_dogs: text('good_with_other_dogs'),
  shedding_level: text('shedding_level'),
  coat_grooming_frequency: text('coat_grooming_frequency'),
  drooling_level: text('drooling_level'),
  openness_to_strangers: text('openness_to_strangers'),
  playfulness_level: text('playfulness_level'),
  watchdog_protective_nature: text('watchdog_protective_nature'),
  adaptability_level: text('adaptability_level'),
  trainability_level: text('trainability_level'),
  energy_level: text('energy_level'),
  barking_level: text('barking_level'),
  mental_stimulation_needs: text('mental_stimulation_needs'),
  weight: text('weight'),
  height: text('height'),
  life_expectancy: text('life_expectancy'),
  source: text('source').default('akc'),
  created_at: timestamp('created_at').defaultNow()
});

export const gooddogBreeds = pgTable('gooddog_breeds', {
  id: serial('id').primaryKey(),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  source: text('source').default('gooddog')
});

export const wagwalkingBreeds = pgTable('wagwalking_breeds', {
  id: serial('id').primaryKey(),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  mix_of: text('mix_of'),
  source: text('source').default('wagwalking')
});

export const kennelclubukBreeds = pgTable('kennelclubuk_breeds', {
  id: serial('id').primaryKey(),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  source: text('source').default('kennelclub_uk')
});

export const chewyBreeds = pgTable('chewy_breeds', {
  id: serial('id').primaryKey(),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  source: text('source').default('chewy')
});

export const dogellBreeds = pgTable('dogell_breeds', {
  id: serial('id').primaryKey(),
  source_url: text('source_url').notNull(),
  original_name: text('original_name').notNull(),
  activity_requirement: text('activity_requirement'),
  affection_level: text('affection_level'),
  akc_classification: text('akc_classification'),
  allergy_friendliness: text('allergy_friendliness'),
  alone_time_tolerance: text('alone_time_tolerance'),
  apartment_adaptability: text('apartment_adaptability'),
  availability: text('availability'),
  average_height: text('average_height'),
  average_lifespan: text('average_lifespan'),
  average_weight: text('average_weight'),
  barking_frequency: text('barking_frequency'),
  bathing_needs: text('bathing_needs'),
  bite_risk_assessment: text('bite_risk_assessment'),
  bite_strength_rating: text('bite_strength_rating'),
  breed_classification: text('breed_classification'),
  breed_type: text('breed_type'),
  breeding_frequency: text('breeding_frequency'),
  cat_friendly: text('cat_friendly'),
  child_compatibility: text('child_compatibility'),
  climate_tolerance: text('climate_tolerance'),
  coat_characteristics: text('coat_characteristics'),
  coat_colors: text('coat_colors'),
  common_names_aliases: text('common_names_aliases'),
  dog_friendly: text('dog_friendly'),
  draft_work_capability: text('draft_work_capability'),
  drooling_tendency: text('drooling_tendency'),
  energy_rating: text('energy_rating'),
  fci_classification: text('fci_classification'),
  food_consumption: text('food_consumption'),
  good_for_first_time_owners: text('good_for_first_time_owners'),
  grooming_requirements: text('grooming_requirements'),
  group: text('group'),
  health_concerns: text('health_concerns'),
  health_problems: text('health_problems'),
  height: text('height'),
  hypoallergenic: boolean('hypoallergenic').default(false),
  impulse_to_wander: text('impulse_to_wander'),
  intelligence_rating: text('intelligence_rating'),
  kennel_club_recognition: text('kennel_club_recognition'),
  lifestyle_adaptability: text('lifestyle_adaptability'),
  maritime_work_ability: text('maritime_work_ability'),
  military_service_background: text('military_service_background'),
  mouthing_tendency: text('mouthing_tendency'),
  obesity_tendency: text('obesity_tendency'),
  office_friendly: text('office_friendly'),
  origin: text('origin'),
  parent_breeds: text('parent_breeds'),
  personality_traits: text('personality_traits'),
  pet_compatibility: text('pet_compatibility'),
  playful_nature: text('playful_nature'),
  popularity_rank: text('popularity_rank'),
  pregnancy_duration: text('pregnancy_duration'),
  prey_drive: text('prey_drive'),
  price_range: text('price_range'),
  puppy_litter_size: text('puppy_litter_size'),
  reviews: text('reviews'),
  scent_detection_ability: text('scent_detection_ability'),
  search_rescue_potential: text('search_rescue_potential'),
  senior_citizens_friendly: text('senior_citizens_friendly'),
  sensitivity_level: text('sensitivity_level'),
  service_dog_capability: text('service_dog_capability'),
  shedding_level: text('shedding_level'),
  size_classification: text('size_classification'),
  sleeping_need: text('sleeping_need'),
  social_needs: text('social_needs'),
  stinkiness_rating: text('stinkiness_rating'),
  stranger_friendly: text('stranger_friendly'),
  territorial_protection: text('territorial_protection'),
  therapy_work_suitability: text('therapy_work_suitability'),
  training_difficulty: text('training_difficulty'),
  vet_care_frequency: text('vet_care_frequency'),
  watchdog_rating: text('watchdog_rating'),
  weight_statistics: text('weight_statistics'),
  images: jsonb('images'),
  raw_data: jsonb('raw_data'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
  
  // Rating fields (numeric 1-5)
  activity_requirement_exercise_need_rating: integer('activity_requirement_exercise_need_rating'),
  affection_level_rating: integer('affection_level_rating'),
  alone_time_tolerance_rating: integer('alone_time_tolerance_rating'),
  apartment_adaptability_rating: integer('apartment_adaptability_rating'),
  availability_rating: integer('availability_rating'),
  barking_frequency_rating: integer('barking_frequency_rating'),
  bite_strength_rating_numeric: integer('bite_strength_rating_numeric'),
  cat_friendly_rating: integer('cat_friendly_rating'),
  child_compatibility_rating: integer('child_compatibility_rating'),
  dog_friendly_rating: integer('dog_friendly_rating'),
  drooling_tendency_rating: integer('drooling_tendency_rating'),
  energy_rating_rating: integer('energy_rating_rating'),
  grooming_requirements_rating: integer('grooming_requirements_rating'),
  health_concerns_rating: integer('health_concerns_rating'),
  impulse_to_wander_or_roam_rating: integer('impulse_to_wander_or_roam_rating'),
  intelligence_rating_rating: integer('intelligence_rating_rating'),
  lifestyle_adaptability_rating: integer('lifestyle_adaptability_rating'),
  mouthing_tendency_rating: integer('mouthing_tendency_rating'),
  obesity_tendency_rating: integer('obesity_tendency_rating'),
  pet_compatibility_rating: integer('pet_compatibility_rating'),
  playful_nature_rating: integer('playful_nature_rating'),
  prey_drive_rating: integer('prey_drive_rating'),
  senior_citizens_friendly_rating: integer('senior_citizens_friendly_rating'),
  sensitivity_level_rating: integer('sensitivity_level_rating'),
  shedding_level_rating: integer('shedding_level_rating'),
  sleeping_need_rating: integer('sleeping_need_rating'),
  social_needs_rating: integer('social_needs_rating'),
  stranger_friendly_rating: integer('stranger_friendly_rating'),
  territorial_protection_rating: integer('territorial_protection_rating'),
  training_difficulty_rating: integer('training_difficulty_rating'),
  user_ratings_rating: integer('user_ratings_rating'),
  watchdog_rating_rating: integer('watchdog_rating_rating'),
  
  // Boolean fields
  allergy_friendliness_boolean: boolean('allergy_friendliness_boolean'),
  draft_work_capability_boolean: boolean('draft_work_capability_boolean'),
  good_for_first_time_owners_boolean: boolean('good_for_first_time_owners_boolean'),
  maritime_work_ability_boolean: boolean('maritime_work_ability_boolean'),
  military_service_background_boolean: boolean('military_service_background_boolean'),
  office_friendly_boolean: boolean('office_friendly_boolean'),
  scent_detection_ability_boolean: boolean('scent_detection_ability_boolean'),
  search_rescue_potential_boolean: boolean('search_rescue_potential_boolean'),
  service_dog_capability_boolean: boolean('service_dog_capability_boolean'),
  therapy_work_suitability_boolean: boolean('therapy_work_suitability_boolean'),
  
  source: text('source').default('dogell')
});

export const dogtimeBreeds = pgTable('dogtime_breeds', {
  id: serial('id').primaryKey(),
  source_url: text('source_url').notNull(),
  original_name: text('original_name').notNull(),
  
  // Rating columns (1-5 scale) - already existed
  adaptability: integer('adaptability'),
  adapts_well_to_apartment_living: integer('adapts_well_to_apartment_living'),
  good_for_novice_dog_owners: integer('good_for_novice_dog_owners'),
  sensitivity_level: integer('sensitivity_level'),
  tolerates_being_alone: integer('tolerates_being_alone'),
  tolerates_cold_weather: integer('tolerates_cold_weather'),
  tolerates_hot_weather: integer('tolerates_hot_weather'),
  all_around_friendliness: integer('all_around_friendliness'),
  best_family_dogs: integer('best_family_dogs'),
  kid_friendly: integer('kid_friendly'),
  dog_friendly: integer('dog_friendly'),
  friendly_toward_strangers: integer('friendly_toward_strangers'),
  health_and_grooming_needs: integer('health_and_grooming_needs'),
  shedding: integer('shedding'),
  drooling_potential: integer('drooling_potential'),
  easy_to_groom: integer('easy_to_groom'),
  general_health: integer('general_health'),
  potential_for_weight_gain: integer('potential_for_weight_gain'),
  size: integer('size'),
  trainability: integer('trainability'),
  easy_to_train: integer('easy_to_train'),
  intelligence: integer('intelligence'),
  potential_for_mouthiness: integer('potential_for_mouthiness'),
  prey_drive: integer('prey_drive'),
  tendency_to_bark_or_howl: integer('tendency_to_bark_or_howl'),
  wanderlust_potential: integer('wanderlust_potential'),
  exercise_needs: integer('exercise_needs'),
  high_energy_level: integer('high_energy_level'),
  intensity: integer('intensity'),
  potential_for_playfulness: integer('potential_for_playfulness'),
  
  // Text content columns - NEW
  description: text('description'),
  overview: text('overview'),
  history: text('history'),
  size_description: text('size_description'),
  personality: text('personality'),
  care: text('care'),
  coat_color_and_grooming: text('coat_color_and_grooming'),
  children_and_other_pets: text('children_and_other_pets'),
  rescue_groups: text('rescue_groups'),
  origin: text('origin'),
  breed_group: text('breed_group'),
  also_known_as: text('also_known_as'),
  health_summary: text('health_summary'),
  behavioral_traits: text('behavioral_traits'),
  temperament_description: text('temperament_description'),
  training_tips: text('training_tips'),
  training_socialization_description: text('training_socialization_description'),
  coat_description: text('coat_description'),
  
  // Physical measurement columns - NEW
  weight_min: integer('weight_min'),
  weight_max: integer('weight_max'),
  height_min: integer('height_min'),
  height_max: integer('height_max'),
  lifespan_min: integer('lifespan_min'),
  lifespan_max: integer('lifespan_max'),
  
  // Metadata
  images: text('images'),
  raw_data: jsonb('raw_data'),
  created_at: timestamp('created_at').defaultNow(),
  updated_at: timestamp('updated_at').defaultNow(),
  
  source: text('source').default('dogtime')
});

// Export types for TypeScript
export type Breed = typeof breeds.$inferSelect;
export type NewBreed = typeof breeds.$inferInsert;
export type HealthRisk = typeof healthRisks.$inferSelect;
export type HealthTest = typeof healthTests.$inferSelect;
export type BreedSource = typeof breedSources.$inferSelect;
export type BreedAlias = typeof breedAliases.$inferSelect;
export type BreedRelationship = typeof breedRelationships.$inferSelect;
export type BreedContent = typeof breedContent.$inferSelect;
export type BreedStandard = typeof breedStandards.$inferSelect;
export type ConflictResolution = typeof conflictResolutions.$inferSelect;
export type BreedFoodInfo = typeof breedFoodInfo.$inferSelect;
export type BreedGrowthData = typeof breedGrowthData.$inferSelect;
export type BreedCoatColor = typeof breedCoatColors.$inferSelect;
export type BreedEyeColor = typeof breedEyeColors.$inferSelect;
export type BreedNoseColor = typeof breedNoseColors.$inferSelect;
export type BreedGroomingTool = typeof breedGroomingTools.$inferSelect;
export type BreedSimilarMaintenance = typeof breedSimilarMaintenance.$inferSelect;
export type BreedSimilarSize = typeof breedSimilarSize.$inferSelect;
export type AkcBreed = typeof akcBreeds.$inferSelect;
export type GooddogBreed = typeof gooddogBreeds.$inferSelect;
export type WagwalkingBreed = typeof wagwalkingBreeds.$inferSelect;
export type KennelclubukBreed = typeof kennelclubukBreeds.$inferSelect;
export type ChewyBreed = typeof chewyBreeds.$inferSelect;
export type DogellBreed = typeof dogellBreeds.$inferSelect;
export type DogtimeBreed = typeof dogtimeBreeds.$inferSelect;



