/**
 * SQLite database schema for dog breed data using Drizzle ORM
 */

import { sqliteTable, text, integer, real, blob } from 'drizzle-orm/sqlite-core';

// Main breeds table with normalized data
export const breeds = sqliteTable('breeds', {
  // Primary identification
  id: integer('id').primaryKey({ autoIncrement: true }),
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
  
  // NEW: Additional Wagwalking fields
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
  images: text('images'), // JSON string array
  
  // Data quality and source information
  source_count: integer('source_count'), // How many sources provided data
  confidence_score: real('confidence_score'), // 0-1 confidence in data quality
  needs_review: integer('needs_review', { mode: 'boolean' }), // Manual review needed
  
  // Timestamps
  created_at: text('created_at').default("datetime('now')"),
  updated_at: text('updated_at').default("datetime('now')")
});

// Health risks table (many-to-many with breeds)
export const healthRisks = sqliteTable('health_risks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  condition: text('condition').notNull(),
  sources: text('sources'), // JSON array of source names that mentioned this risk
  severity: text('severity'), // 'low', 'medium', 'high' if available
});

// Health tests table (many-to-many with breeds)
export const healthTests = sqliteTable('health_tests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  test_name: text('test_name').notNull(),
  sources: text('sources'), // JSON array of source names that recommended this test
  required: integer('required', { mode: 'boolean' }), // Whether this is a required test
});

// Source attribution table - tracks which sources contributed to each breed
export const breedSources = sqliteTable('breed_sources', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  source_name: text('source_name').notNull(), // 'akc', 'kennelclub_uk', etc.
  source_url: text('source_url'),
  data_quality: real('data_quality'), // 0-1 score for this source's data quality
  fields_provided: text('fields_provided'), // JSON array of fields this source provided
});

// Breed aliases table - for name variations and search
export const breedAliases = sqliteTable('breed_aliases', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  alias_name: text('alias_name').notNull(),
  alias_type: text('alias_type'), // 'common_name', 'kennel_club', 'historical', etc.
});

// Breed relationships table - for mixes and related breeds
export const breedRelationships = sqliteTable('breed_relationships', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  child_breed_id: integer('child_breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  parent_breed_id: integer('parent_breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  relationship_type: text('relationship_type').notNull(), // 'parent', 'related', 'similar'
  role: text('role'), // 'primary', 'secondary' for mixes
  confidence: real('confidence'), // 0-1 confidence in this relationship
  sources: text('sources'), // JSON array of source names that provided this relationship
});

// Breed content table - for rich text descriptions
export const breedContent = sqliteTable('breed_content', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  content_type: text('content_type').notNull(), // 'overview', 'temperament', 'history', 'appearance', 'training', etc.
  content: text('content').notNull(),
  source_name: text('source_name').notNull(),
  source_url: text('source_url'),
});

// Breed standards table - for official UK Kennel Club breed standard sections
export const breedStandards = sqliteTable('breed_standards', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  section_name: text('section_name').notNull(), // 'General appearance', 'Characteristics', 'Temperament', etc.
  section_content: text('section_content').notNull(), // The actual standard text for this section
  source_url: text('source_url'), // Original KC UK page
  created_at: text('created_at').default("datetime('now')"),
  updated_at: text('updated_at').default("datetime('now')"),
});

// Conflict log table - track resolution decisions for debugging
export const conflictResolutions = sqliteTable('conflict_resolutions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }),
  field_name: text('field_name').notNull(),
  input_values: text('input_values'), // JSON of conflicting values from sources
  resolved_value: text('resolved_value'),
  resolution_method: text('resolution_method'), // 'weighted_average', 'source_priority', etc.
  confidence: real('confidence'),
  created_at: text('created_at').default("datetime('now')")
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

// Extended breed data tables for additional Wagwalking fields

// Food and feeding information
export const breedFoodInfo = sqliteTable('breed_food_info', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  cups_per_day: text('cups_per_day'), // "1 cups", "2.5 cups", etc.
  daily_cost_min: real('daily_cost_min'), // Parsed from "$1.20 - $1.40" format
  daily_cost_max: real('daily_cost_max'),
  monthly_cost_min: real('monthly_cost_min'), // Parsed from "$34.00 - $45.00" format  
  monthly_cost_max: real('monthly_cost_max'),
  source_name: text('source_name').notNull(), // "wagwalking"
  created_at: text('created_at').default("datetime('now')"),
  updated_at: text('updated_at').default("datetime('now')")
});

// Growth data by age milestones
export const breedGrowthData = sqliteTable('breed_growth_data', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  age_months: integer('age_months').notNull(), // 6, 12, 18, etc.
  male_height_inches: real('male_height_inches'),
  male_weight_lbs: real('male_weight_lbs'),
  female_height_inches: real('female_height_inches'),
  female_weight_lbs: real('female_weight_lbs'),
  source_name: text('source_name').notNull(),
  created_at: text('created_at').default("datetime('now')"),
  updated_at: text('updated_at').default("datetime('now')")
});

// Coat colors (many-to-many since breeds can have multiple colors)
export const breedCoatColors = sqliteTable('breed_coat_colors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  color: text('color').notNull(), // "Black", "Brown", "White", etc.
  source_name: text('source_name').notNull(),
  created_at: text('created_at').default("datetime('now')")
});

// Eye colors (many-to-many)  
export const breedEyeColors = sqliteTable('breed_eye_colors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  color: text('color').notNull(), // "Brown", "Blue", "Amber", etc.
  source_name: text('source_name').notNull(),
  created_at: text('created_at').default("datetime('now')")
});

// Nose colors (many-to-many)
export const breedNoseColors = sqliteTable('breed_nose_colors', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  color: text('color').notNull(), // "Black", "Brown", "Pink", etc.
  source_name: text('source_name').notNull(),
  created_at: text('created_at').default("datetime('now')")
});

// Grooming tools/brushes needed (many-to-many)
export const breedGroomingTools = sqliteTable('breed_grooming_tools', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  tool_name: text('tool_name').notNull(), // "Pin Brush", "Slicker Brush", "Nail Clipper", etc.
  source_name: text('source_name').notNull(),
  created_at: text('created_at').default("datetime('now')")
});

// Similar maintenance breeds (breeds with similar care requirements)
export const breedSimilarMaintenance = sqliteTable('breed_similar_maintenance', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  similar_breed_name: text('similar_breed_name').notNull(), // Name of the similar breed
  similarity_score: integer('similarity_score'), // 0-100 percentage similarity
  source_name: text('source_name').notNull(),
  created_at: text('created_at').default("datetime('now')")
});

// Similarly sized breeds (breeds with similar physical size)
export const breedSimilarSize = sqliteTable('breed_similar_size', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  breed_id: integer('breed_id').references(() => breeds.id, { onDelete: 'cascade' }).notNull(),
  similar_breed_name: text('similar_breed_name').notNull(), // Name of the similar breed
  similarity_score: integer('similarity_score'), // 0-100 percentage similarity
  source_name: text('source_name').notNull(),
  created_at: text('created_at').default("datetime('now')")
});



// Export types for new tables
export type BreedFoodInfo = typeof breedFoodInfo.$inferSelect;
export type NewBreedFoodInfo = typeof breedFoodInfo.$inferInsert;
export type BreedGrowthData = typeof breedGrowthData.$inferSelect;
export type NewBreedGrowthData = typeof breedGrowthData.$inferInsert;
export type BreedCoatColor = typeof breedCoatColors.$inferSelect;
export type NewBreedCoatColor = typeof breedCoatColors.$inferInsert;
export type BreedEyeColor = typeof breedEyeColors.$inferSelect;
export type NewBreedEyeColor = typeof breedEyeColors.$inferInsert;
export type BreedNoseColor = typeof breedNoseColors.$inferSelect;
export type NewBreedNoseColor = typeof breedNoseColors.$inferInsert;
export type BreedGroomingTool = typeof breedGroomingTools.$inferSelect;
export type NewBreedGroomingTool = typeof breedGroomingTools.$inferInsert;
export type BreedSimilarMaintenance = typeof breedSimilarMaintenance.$inferSelect;
export type NewBreedSimilarMaintenance = typeof breedSimilarMaintenance.$inferInsert;
export type BreedSimilarSize = typeof breedSimilarSize.$inferSelect;
export type NewBreedSimilarSize = typeof breedSimilarSize.$inferInsert;


