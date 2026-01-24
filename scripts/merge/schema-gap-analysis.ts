/**
 * Schema Gap Analysis: Source Tables vs Unified Breeds Schema
 * 
 * This file documents the mapping between source table columns and the unified breeds schema,
 * identifying gaps and proposing additions.
 */

// =============================================================================
// UNIFIED BREEDS SCHEMA (Current - 113 columns)
// =============================================================================

export const UNIFIED_SCHEMA_COLUMNS = {
  // Identity
  id: 'integer',
  slug: 'text',
  canonical_name: 'text',
  alternate_names: 'text[]',
  
  // Classification
  breed_group: 'text',
  akc_group: 'text',
  fci_group: 'text',
  ukc_group: 'text',
  breed_type: 'text',
  is_mix_breed: 'boolean',
  parent_breeds: 'text[]',
  
  // Size/Weight/Height
  size_category: 'text',
  weight_min_lbs: 'real',
  weight_max_lbs: 'real',
  weight_male_min_lbs: 'real',
  weight_male_max_lbs: 'real',
  weight_female_min_lbs: 'real',
  weight_female_max_lbs: 'real',
  height_min_inches: 'real',
  height_max_inches: 'real',
  height_male_min_inches: 'real',
  height_male_max_inches: 'real',
  height_female_min_inches: 'real',
  height_female_max_inches: 'real',
  lifespan_min_years: 'integer',
  lifespan_max_years: 'integer',
  
  // Coat
  coat_type: 'text[]',
  coat_length: 'text',
  coat_texture: 'text',
  coat_colors: 'text[]',
  hypoallergenic: 'boolean',
  
  // Ratings (1-5 scale) - 30 ratings
  rating_affectionate_with_family: 'smallint',
  rating_good_with_children: 'smallint',
  rating_good_with_other_dogs: 'smallint',
  rating_good_with_cats: 'smallint',
  rating_good_with_strangers: 'smallint',
  rating_playfulness: 'smallint',
  rating_barking_level: 'smallint',
  rating_prey_drive: 'smallint',
  rating_wanderlust: 'smallint',
  rating_mouthiness: 'smallint',
  rating_watchdog_instinct: 'smallint',
  rating_territorial: 'smallint',
  rating_trainability: 'smallint',
  rating_intelligence: 'smallint',
  rating_mental_stimulation_needs: 'smallint',
  rating_exercise_needs: 'smallint',
  rating_energy_level: 'smallint',
  rating_grooming_needs: 'smallint',
  rating_shedding_level: 'smallint',
  rating_drooling_level: 'smallint',
  rating_general_health: 'smallint',
  rating_apartment_suitability: 'smallint',
  rating_tolerates_being_alone: 'smallint',
  rating_cold_weather_tolerance: 'smallint',
  rating_hot_weather_tolerance: 'smallint',
  rating_sensitivity_level: 'smallint',
  rating_good_for_novice_owners: 'smallint',
  rating_overall_adaptability: 'smallint',
  rating_overall_friendliness: 'smallint',
  rating_overall_health_grooming: 'smallint',
  rating_overall_trainability: 'smallint',
  
  // Text descriptions
  description_short: 'text',
  description_full: 'text',
  text_history: 'text',
  text_temperament: 'text',
  text_appearance: 'text',
  text_health: 'text',
  text_grooming: 'text',
  text_exercise: 'text',
  text_training: 'text',
  text_nutrition: 'text',
  text_children_pets: 'text',
  text_living_needs: 'text',
  
  // Arrays
  highlights: 'text[]',
  personality_traits: 'text[]',
  common_health_issues: 'text[]',
  recommended_tests: 'text[]',
  
  // Origin
  country_of_origin: 'text',
  origin_regions: 'text[]',
  date_of_origin: 'text',
  original_purpose: 'text',
  bred_for: 'text[]',
  ancestry: 'text',
  
  // Physical standard
  physical_standard: 'jsonb',
  general_appearance: 'text',
  
  // Capabilities
  capability_service_dog: 'boolean',
  capability_therapy_dog: 'boolean',
  capability_search_rescue: 'boolean',
  capability_scent_detection: 'boolean',
  capability_guard_dog: 'boolean',
  capability_herding: 'boolean',
  capability_hunting: 'boolean',
  
  // Exercise
  exercise_minutes_per_day: 'integer',
  exercise_miles_per_week: 'real',
  exercise_time_text: 'text',
  favorite_activities: 'text[]',
  brushing_frequency: 'text',
  needs_professional_grooming: 'boolean',
  
  // Food/Cost
  cups_per_day: 'real',
  daily_food_cost_min: 'real',
  daily_food_cost_max: 'real',
  monthly_food_cost_min: 'real',
  monthly_food_cost_max: 'real',
  
  // Price
  price_range_min: 'integer',
  price_range_max: 'integer',
  
  // Popularity
  popularity_rank: 'integer',
  
  // Media
  images: 'jsonb',
  
  // Related
  related_breeds: 'text[]',
  
  // Sources
  sources: 'jsonb',
  source_confidence: 'jsonb',
  
  // Meta
  created_at: 'timestamp',
  updated_at: 'timestamp',
} as const;


// =============================================================================
// SOURCE TABLE MAPPINGS
// =============================================================================

/**
 * DOGELL_BREEDS -> UNIFIED BREEDS MAPPING
 * 
 * Dogell has 120 columns - the richest source
 */
export const DOGELL_MAPPING = {
  // MAPPED FIELDS
  mapped: {
    original_name: 'canonical_name',
    source_url: 'sources',
    akc_classification: 'akc_group',
    fci_classification: 'fci_group',
    breed_type: 'breed_type',
    parent_breeds: 'parent_breeds',
    size_classification: 'size_category',
    average_weight: 'weight_min/max_lbs',
    average_height: 'height_min/max_inches',
    average_lifespan: 'lifespan_min/max_years',
    height: 'height_min/max_inches',
    weight_statistics: 'weight_min/max_lbs',
    coat_characteristics: 'coat_type',
    coat_colors: 'coat_colors',
    hypoallergenic: 'hypoallergenic',
    common_names_aliases: 'alternate_names',
    origin: 'country_of_origin',
    personality_traits: 'personality_traits',
    health_problems: 'common_health_issues',
    health_concerns: 'text_health',
    grooming_requirements: 'text_grooming',
    group: 'breed_group',
    images: 'images',
    popularity_rank: 'popularity_rank',
    price_range: 'price_range_min/max',
    
    // Ratings (1-5)
    affection_level_rating: 'rating_affectionate_with_family',
    child_compatibility_rating: 'rating_good_with_children',
    dog_friendly_rating: 'rating_good_with_other_dogs',
    cat_friendly_rating: 'rating_good_with_cats',
    stranger_friendly_rating: 'rating_good_with_strangers',
    playful_nature_rating: 'rating_playfulness',
    barking_frequency_rating: 'rating_barking_level',
    prey_drive_rating: 'rating_prey_drive',
    impulse_to_wander_or_roam_rating: 'rating_wanderlust',
    mouthing_tendency_rating: 'rating_mouthiness',
    watchdog_rating_rating: 'rating_watchdog_instinct',
    territorial_protection_rating: 'rating_territorial',
    training_difficulty_rating: 'rating_trainability',
    intelligence_rating_rating: 'rating_intelligence',
    activity_requirement_exercise_need_rating: 'rating_exercise_needs',
    energy_rating_rating: 'rating_energy_level',
    grooming_requirements_rating: 'rating_grooming_needs',
    shedding_level_rating: 'rating_shedding_level',
    drooling_tendency_rating: 'rating_drooling_level',
    health_concerns_rating: 'rating_general_health',
    apartment_adaptability_rating: 'rating_apartment_suitability',
    alone_time_tolerance_rating: 'rating_tolerates_being_alone',
    sensitivity_level_rating: 'rating_sensitivity_level',
    good_for_first_time_owners_boolean: 'rating_good_for_novice_owners',
    lifestyle_adaptability_rating: 'rating_overall_adaptability',
    pet_compatibility_rating: 'rating_good_with_other_dogs', // duplicate
    social_needs_rating: 'rating_overall_friendliness',
    senior_citizens_friendly_rating: null, // NO MAPPING
    
    // Capabilities
    service_dog_capability_boolean: 'capability_service_dog',
    therapy_work_suitability_boolean: 'capability_therapy_dog',
    search_rescue_potential_boolean: 'capability_search_rescue',
    scent_detection_ability_boolean: 'capability_scent_detection',
  },
  
  // UNMAPPED FIELDS - Need new columns in unified schema
  unmapped: {
    // Breeding/Reproduction
    breeding_frequency: 'NEW: breeding_frequency (text)',
    pregnancy_duration: 'NEW: pregnancy_duration_days (integer)',
    puppy_litter_size: 'NEW: litter_size_min/max (integer)',
    
    // Physical
    bite_strength_rating_numeric: 'NEW: bite_strength_psi (integer)',
    bite_risk_assessment: 'text - could add to text_health or physical_standard',
    
    // Behavioral
    obesity_tendency_rating: 'NEW: rating_obesity_tendency (smallint)',
    stinkiness_rating: 'NEW: rating_stinkiness (smallint)',
    sleeping_need_rating: 'NEW: rating_sleeping_needs (smallint)',
    bathing_needs: 'Could incorporate into text_grooming',
    
    // Lifestyle
    office_friendly_boolean: 'NEW: rating_office_friendly (smallint)',
    availability_rating: 'NEW: rating_availability (smallint)',
    climate_tolerance: 'Already have cold/hot weather ratings',
    
    // Capabilities (additional)
    draft_work_capability_boolean: 'NEW: capability_draft_work (boolean)',
    maritime_work_ability_boolean: 'NEW: capability_maritime_work (boolean)',
    military_service_background_boolean: 'NEW: capability_military_history (boolean)',
    
    // Other
    food_consumption: 'Could map to cups_per_day',
    vet_care_frequency: 'NEW: vet_visits_per_year (text or integer)',
    reviews: 'NEW: user_reviews_summary (text)',
    user_ratings_rating: 'NEW: community_rating (smallint)',
    kennel_club_recognition: 'NEW: kennel_club_recognition (text[])',
  },
};

/**
 * AKC_BREEDS -> UNIFIED BREEDS MAPPING
 */
export const AKC_MAPPING = {
  mapped: {
    original_name: 'canonical_name',
    source_url: 'sources',
    group: 'akc_group',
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
    coat_type: 'coat_type',
    coat_length: 'coat_length',
    recommended_tests: 'recommended_tests',
    related_breeds: 'related_breeds',
    images: 'images',
    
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
  },
  
  unmapped: {
    health_statement_link: 'NEW: health_statement_url (text)',
    description_ld: 'Structured data - can extract additional fields',
  },
};

/**
 * CHEWY_BREEDS -> UNIFIED BREEDS MAPPING
 */
export const CHEWY_MAPPING = {
  mapped: {
    original_name: 'canonical_name',
    source_url: 'sources',
    temperament: 'personality_traits',
    weight: 'weight_min/max_lbs',
    height: 'height_min/max_inches',
    life_expectancy: 'lifespan_min/max_years',
    coat_color: 'coat_colors',
    characteristics: 'description_short',
    appearance: 'text_appearance',
    temperament_description: 'text_temperament',
    care_grooming: 'text_grooming',
    health_description: 'text_health',
    exercise_description: 'text_exercise',
    training_description: 'text_training',
    history: 'text_history',
    nutrition: 'text_nutrition',
    related_breeds: 'related_breeds',
    images: 'images',
    
    // Ratings
    maintenance_level: 'rating_overall_health_grooming',
    friendliness: 'rating_overall_friendliness',
    exercise_needs: 'rating_exercise_needs',
    health_issues: 'rating_general_health',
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
  },
  
  unmapped: {
    header_intro: 'Could use for description_short',
    header_updated: 'Meta - not needed',
  },
};

/**
 * DOGTIME_BREEDS -> UNIFIED BREEDS MAPPING
 */
export const DOGTIME_MAPPING = {
  mapped: {
    original_name: 'canonical_name',
    source_url: 'sources',
    description: 'description_short',
    overview: 'description_full',
    history: 'text_history',
    size_description: 'text_appearance',
    personality: 'text_temperament',
    care: 'text_grooming',
    coat_color_and_grooming: 'text_grooming',
    children_and_other_pets: 'text_children_pets',
    origin: 'country_of_origin',
    breed_group: 'breed_group',
    also_known_as: 'alternate_names',
    health_summary: 'text_health',
    behavioral_traits: 'personality_traits',
    temperament_description: 'text_temperament',
    training_tips: 'text_training',
    training_socialization_description: 'text_training',
    coat_description: 'text_appearance',
    weight_min: 'weight_min_lbs',
    weight_max: 'weight_max_lbs',
    height_min: 'height_min_inches',
    height_max: 'height_max_inches',
    lifespan_min: 'lifespan_min_years',
    lifespan_max: 'lifespan_max_years',
    feeding: 'text_nutrition',
    highlights: 'highlights',
    highlights_list: 'highlights',
    parent_breeds: 'parent_breeds',
    is_mix_breed: 'is_mix_breed',
    images: 'images',
    
    // Ratings
    adaptability: 'rating_overall_adaptability',
    adapts_well_to_apartment_living: 'rating_apartment_suitability',
    all_around_friendliness: 'rating_overall_friendliness',
    dog_friendly: 'rating_good_with_other_dogs',
    drooling_potential: 'rating_drooling_level',
    easy_to_groom: 'rating_grooming_needs',
    easy_to_train: 'rating_trainability',
    exercise_needs: 'rating_exercise_needs',
    friendly_toward_strangers: 'rating_good_with_strangers',
    general_health: 'rating_general_health',
    good_for_novice_dog_owners: 'rating_good_for_novice_owners',
    health_and_grooming_needs: 'rating_overall_health_grooming',
    high_energy_level: 'rating_energy_level',
    intelligence: 'rating_intelligence',
    kid_friendly: 'rating_good_with_children',
    potential_for_mouthiness: 'rating_mouthiness',
    potential_for_playfulness: 'rating_playfulness',
    prey_drive: 'rating_prey_drive',
    sensitivity_level: 'rating_sensitivity_level',
    shedding: 'rating_shedding_level',
    size: 'size_category',
    tendency_to_bark_or_howl: 'rating_barking_level',
    tolerates_being_alone: 'rating_tolerates_being_alone',
    tolerates_cold_weather: 'rating_cold_weather_tolerance',
    tolerates_hot_weather: 'rating_hot_weather_tolerance',
    trainability: 'rating_overall_trainability',
    wanderlust_potential: 'rating_wanderlust',
  },
  
  unmapped: {
    best_family_dogs: 'NEW: rating_family_dog (smallint)',
    intensity: 'NEW: rating_intensity (smallint)',
    potential_for_weight_gain: 'NEW: rating_weight_gain_tendency (smallint)',
    rescue_groups: 'NEW: rescue_groups (text)',
    breed_organizations: 'NEW: breed_organizations (text)',
    puppies_and_rescue: 'Could incorporate into text or separate field',
    quick_facts: 'NEW: quick_facts (text[] or jsonb)',
    faq_content: 'NEW: faq_content (text)',
    taxonomy_tags: 'NEW: taxonomy_tags (text[])',
    mix_tags: 'Could merge with parent_breeds metadata',
  },
};

/**
 * GOODDOG_BREEDS -> UNIFIED BREEDS MAPPING
 */
export const GOODDOG_MAPPING = {
  mapped: {
    original_name: 'canonical_name',
    source_url: 'sources',
    lifespan_years_min: 'lifespan_min_years',
    lifespan_years_max: 'lifespan_max_years',
    height: 'height_min/max_inches',
    size: 'size_category',
    colors: 'coat_colors',
    coat_texture: 'coat_texture',
    coat_type: 'coat_type',
    coat_length: 'coat_length',
    exercise_time: 'exercise_time_text',
    favorite_activities: 'favorite_activities',
    brushing_frequency: 'brushing_frequency',
    needs_professional_grooming: 'needs_professional_grooming',
    health_issues: 'common_health_issues',
    bred_for: 'bred_for',
    country_of_origin: 'country_of_origin',
    temperament_list: 'personality_traits',
    related_breeds: 'related_breeds',
    appearance: 'text_appearance',
    grooming: 'text_grooming',
    exercise: 'text_exercise',
    training: 'text_training',
    diet_and_nutrition: 'text_nutrition',
    health_issues_details: 'text_health',
    history: 'text_history',
    images: 'images',
    
    // Ratings
    affectionate_with_family: 'rating_affectionate_with_family',
    watchdog_level: 'rating_watchdog_instinct',
    playfulness: 'rating_playfulness',
    adaptability: 'rating_overall_adaptability',
    social_needs: 'rating_overall_friendliness',
    intelligence: 'rating_intelligence',
    good_with_dogs: 'rating_good_with_other_dogs',
    good_with_kids: 'rating_good_with_children',
    good_with_pets: 'rating_good_with_cats', // Similar concept
    good_with_strangers: 'rating_good_with_strangers',
    good_for_apartments: 'rating_apartment_suitability',
    barking_level: 'rating_barking_level',
    trainability: 'rating_trainability',
    exercise_needs: 'rating_exercise_needs',
    grooming_needs: 'rating_grooming_needs',
    drooling_level: 'rating_drooling_level',
  },
  
  unmapped: {
    good_service_dog: 'Could map to capability_service_dog (convert rating to boolean)',
    mental_exercise_needs: 'rating_mental_stimulation_needs exists - should map',
    popularity_level: 'Could map to popularity_rank (normalize)',
  },
};

/**
 * KENNELCLUBUK_BREEDS -> UNIFIED BREEDS MAPPING
 */
export const KENNELCLUBUK_MAPPING = {
  mapped: {
    original_name: 'canonical_name',
    source_url: 'sources',
    group: 'breed_group',
    size: 'size_category',
    exercise: 'exercise_time_text',
    grooming: 'text_grooming',
    coat_length: 'coat_length',
    sheds: 'rating_shedding_level', // Convert text to rating
    lifespan: 'lifespan_min/max_years',
    colors: 'coat_colors',
    general_appearance: 'general_appearance',
    characteristics: 'description_short',
    temperament: 'text_temperament',
    about: 'description_full',
    images: 'images',
    colour: 'coat_colors',
    coat: 'coat_type',
  },
  
  unmapped: {
    // Physical standard details - ALL go into physical_standard JSONB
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
    
    // Unique fields
    vulnerable_native_breed: 'NEW: is_vulnerable_breed (boolean)',
    town_or_country: 'NEW: living_environment (text) or incorporate into text_living_needs',
    size_of_home: 'Incorporate into text_living_needs',
    size_of_garden: 'Incorporate into text_living_needs',
    breed_category: 'Could map to breed_type',
    breed_tagline: 'Could use for description_short',
    prospective_buyer_note: 'NEW: buyer_considerations (text)',
  },
};

/**
 * WAGWALKING_BREEDS -> UNIFIED BREEDS MAPPING
 */
export const WAGWALKING_MAPPING = {
  mapped: {
    original_name: 'canonical_name',
    source_url: 'sources',
    breed_overview: 'description_full',
    weight_range: 'weight_min/max_lbs',
    height_range: 'height_min/max_inches',
    weight: 'weight_min/max_lbs',
    height: 'height_min/max_inches',
    male_height: 'height_male_min/max_inches',
    male_weight: 'weight_male_min/max_lbs',
    female_height: 'height_female_min/max_inches',
    female_weight: 'weight_female_min/max_lbs',
    coat_colors: 'coat_colors',
    coat_texture: 'coat_texture',
    coat_length: 'coat_length',
    coat_density: 'coat_type',
    brushes: 'physical_standard.grooming_tools',
    brushing_frequency: 'brushing_frequency',
    activity_level: 'rating_energy_level',
    walk_mileage_per_week: 'exercise_miles_per_week',
    activity_minutes_per_day: 'exercise_minutes_per_day',
    origin_regions: 'origin_regions',
    purpose: 'original_purpose',
    date_of_origin: 'date_of_origin',
    ancestry: 'ancestry',
    lifespan: 'lifespan_min/max_years',
    cups_per_day: 'cups_per_day',
    daily_cost_min: 'daily_food_cost_min',
    daily_cost_max: 'daily_food_cost_max',
    monthly_cost_min: 'monthly_food_cost_min',
    monthly_cost_max: 'monthly_food_cost_max',
    health_risks: 'common_health_issues',
    breed_history: 'text_history',
    breed_appearance: 'text_appearance',
    temperament: 'text_temperament',
    activity_requirements: 'text_exercise',
    images: 'images',
    mix_of: 'parent_breeds',
  },
  
  unmapped: {
    eye_colors: 'NEW: eye_colors (text[])',
    nose_colors: 'NEW: nose_colors (text[])',
    food_consumption: 'Could use for cups_per_day backup',
    growth_by_month: 'NEW: growth_chart (jsonb)',
    similar_maintenance_breeds: 'Could merge into related_breeds',
    similarly_sized_breeds: 'Could merge into related_breeds',
    top_breeders: 'NEW: recommended_breeders (text)',
  },
};


// =============================================================================
// PROPOSED SCHEMA ADDITIONS
// =============================================================================

export const PROPOSED_NEW_COLUMNS = {
  // Breeding/Reproduction (from dogell)
  litter_size_min: { type: 'smallint', source: 'dogell' },
  litter_size_max: { type: 'smallint', source: 'dogell' },
  pregnancy_duration_days: { type: 'smallint', source: 'dogell' },
  
  // Physical attributes (from wagwalking, dogell)
  eye_colors: { type: 'text[]', source: 'wagwalking' },
  nose_colors: { type: 'text[]', source: 'wagwalking' },
  bite_strength_psi: { type: 'integer', source: 'dogell' },
  
  // Additional ratings
  rating_obesity_tendency: { type: 'smallint', source: 'dogell' },
  rating_sleeping_needs: { type: 'smallint', source: 'dogell' },
  rating_intensity: { type: 'smallint', source: 'dogtime' },
  rating_family_dog: { type: 'smallint', source: 'dogtime' },
  rating_weight_gain_tendency: { type: 'smallint', source: 'dogtime' },
  rating_office_friendly: { type: 'smallint', source: 'dogell' },
  community_rating: { type: 'smallint', source: 'dogell' },
  
  // Additional capabilities
  capability_draft_work: { type: 'boolean', source: 'dogell' },
  capability_maritime_work: { type: 'boolean', source: 'dogell' },
  capability_military_history: { type: 'boolean', source: 'dogell' },
  
  // Living/Conservation
  is_vulnerable_breed: { type: 'boolean', source: 'kennelclub' },
  living_environment: { type: 'text', source: 'kennelclub' },
  
  // Resources
  health_statement_url: { type: 'text', source: 'akc' },
  rescue_groups: { type: 'text', source: 'dogtime' },
  breed_organizations: { type: 'text', source: 'dogtime' },
  recommended_breeders: { type: 'text', source: 'wagwalking' },
  buyer_considerations: { type: 'text', source: 'kennelclub' },
  
  // Growth/Development
  growth_chart: { type: 'jsonb', source: 'wagwalking' },
  
  // FAQ/Quick reference
  quick_facts: { type: 'text[]', source: 'dogtime' },
  faq_content: { type: 'text', source: 'dogtime' },
  
  // Recognition
  kennel_club_recognition: { type: 'text[]', source: 'dogell' },
};

// Total new columns: 25



