/**
 * New SQLite database schema for dog breed data using Drizzle ORM
 */

import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

// Central canonical breeds table
export const newBreeds = sqliteTable('new_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  slug: text('slug').unique().notNull(),
  canonical_name: text('canonical_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  coat_length: text('coat_length'),
  weight_male_min: integer('weight_male_min'),
  weight_male_max: integer('weight_male_max'),
  weight_female_min: integer('weight_female_min'),
  weight_female_max: integer('weight_female_max'),
  height_male_min: integer('height_male_min'),
  height_male_max: integer('height_male_max'),
  height_female_min: integer('height_female_min'),
  height_female_max: integer('height_female_max'),
  life_expectancy_min: integer('life_expectancy_min'),
  life_expectancy_max: integer('life_expectancy_max'),
  breed_group: text('breed_group'),
  purpose: text('purpose'),
  origin_regions: text('origin_regions'),
  walk_mileage_per_week: integer('walk_mileage_per_week'),
  activity_minutes_per_day: integer('activity_minutes_per_day'),
  coat_texture: text('coat_texture'),
  coat_density: text('coat_density'),
  brushing_frequency: text('brushing_frequency'),
  images: text('images'),
  source_count: integer('source_count'),
  confidence_score: real('confidence_score'),
  needs_review: integer('needs_review', { mode: 'boolean' }).default(false),
  is_mixed_breed: integer('is_mixed_breed', { mode: 'boolean' }),
  parent_breed_1: text('parent_breed_1'),
  parent_breed_2: text('parent_breed_2'),
  parent_breed_confidence: real('parent_breed_confidence'),
  created_at: text('created_at').default('CURRENT_TIMESTAMP'),
  updated_at: text('updated_at').default('CURRENT_TIMESTAMP')
});

// Breed mappings table
export const breedMappings = sqliteTable('breed_mappings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').notNull().references(() => newBreeds.id, { onDelete: 'cascade' }),
  source_name: text('source_name').notNull(),
  source_breed_id: integer('source_breed_id').notNull(),
  original_name: text('original_name').notNull(),
  confidence: real('confidence').default(1.0),
  created_at: text('created_at').default('CURRENT_TIMESTAMP')
});

// Source tables with actual database structure
export const akcBreeds = sqliteTable('akc_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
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
  created_at: text('created_at').default('CURRENT_TIMESTAMP')
});

export const gooddogBreeds = sqliteTable('gooddog_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  source: text('source').default('gooddog')
});

export const wagwalkingBreeds = sqliteTable('wagwalking_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  mix_of: text('mix_of'),
  source: text('source').default('wagwalking')
});

export const kennelclubukBreeds = sqliteTable('kennelclubuk_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  source: text('source').default('kennelclub_uk')
});

export const chewyBreeds = sqliteTable('chewy_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  source: text('source').default('chewy')
});

export const dogellBreeds = sqliteTable('dogell_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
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
  hypoallergenic: integer('hypoallergenic', { mode: 'boolean' }).default(false),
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
  images: text('images'),
  raw_data: text('raw_data'),
  created_at: text('created_at').default('CURRENT_TIMESTAMP'),
  updated_at: text('updated_at').default('CURRENT_TIMESTAMP'),
  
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
  allergy_friendliness_boolean: integer('allergy_friendliness_boolean', { mode: 'boolean' }),
  draft_work_capability_boolean: integer('draft_work_capability_boolean', { mode: 'boolean' }),
  good_for_first_time_owners_boolean: integer('good_for_first_time_owners_boolean', { mode: 'boolean' }),
  maritime_work_ability_boolean: integer('maritime_work_ability_boolean', { mode: 'boolean' }),
  military_service_background_boolean: integer('military_service_background_boolean', { mode: 'boolean' }),
  office_friendly_boolean: integer('office_friendly_boolean', { mode: 'boolean' }),
  scent_detection_ability_boolean: integer('scent_detection_ability_boolean', { mode: 'boolean' }),
  search_rescue_potential_boolean: integer('search_rescue_potential_boolean', { mode: 'boolean' }),
  service_dog_capability_boolean: integer('service_dog_capability_boolean', { mode: 'boolean' }),
  therapy_work_suitability_boolean: integer('therapy_work_suitability_boolean', { mode: 'boolean' }),
  
  source: text('source').default('dogell')
});

export const dogtimeBreeds = sqliteTable('dogtime_breeds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  original_name: text('original_name').notNull(),
  exercise: integer('exercise'),
  shedding: integer('shedding'),
  grooming: integer('grooming'),
  trainability: integer('trainability'),
  size: text('size'),
  source: text('source').default('dogtime')
});

// Supporting tables
export const newHealthRisks = sqliteTable('new_health_risks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').notNull().references(() => newBreeds.id, { onDelete: 'cascade' }),
  risk_name: text('risk_name').notNull(),
  severity: text('severity'),
  source: text('source').notNull()
});

export const newBreedAliases = sqliteTable('new_breed_aliases', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').notNull().references(() => newBreeds.id, { onDelete: 'cascade' }),
  alias_name: text('alias_name').notNull(),
  source: text('source').notNull()
});

export const newConflictResolutions = sqliteTable('new_conflict_resolutions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').notNull().references(() => newBreeds.id, { onDelete: 'cascade' }),
  field_name: text('field_name').notNull(),
  final_value: text('final_value'),
  conflict_sources: text('conflict_sources'),
  resolution_method: text('resolution_method'),
  confidence: real('confidence').default(1.0)
});

export const newBreedRelationships = sqliteTable('new_breed_relationships', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  child_breed_id: integer('child_breed_id').notNull().references(() => newBreeds.id, { onDelete: 'cascade' }),
  parent_breed_id: integer('parent_breed_id'),
  parent_breed_name: text('parent_breed_name').notNull(),
  relationship_type: text('relationship_type').default('parent'),
  role: text('role'),
  confidence: real('confidence').default(0.8),
  sources: text('sources'),
  created_at: text('created_at').default('CURRENT_TIMESTAMP'),
  updated_at: text('updated_at').default('CURRENT_TIMESTAMP')
});
