-- Migration: Add numeric rating and boolean fields to dogell_breeds table
-- These fields come from our enhanced star rating and checkbox extraction

-- Add numeric rating fields (1-5 scale)
ALTER TABLE dogell_breeds ADD COLUMN activity_requirement_exercise_need_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN affection_level_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN alone_time_tolerance_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN apartment_adaptability_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN availability_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN barking_frequency_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN bite_strength_rating_numeric INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN cat_friendly_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN child_compatibility_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN dog_friendly_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN drooling_tendency_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN energy_rating_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN grooming_requirements_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN health_concerns_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN impulse_to_wander_or_roam_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN intelligence_rating_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN lifestyle_adaptability_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN mouthing_tendency_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN obesity_tendency_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN pet_compatibility_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN playful_nature_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN prey_drive_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN senior_citizens_friendly_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN sensitivity_level_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN shedding_level_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN sleeping_need_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN social_needs_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN stranger_friendly_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN territorial_protection_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN training_difficulty_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN user_ratings_rating INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN watchdog_rating_rating INTEGER;

-- Add boolean capability fields
ALTER TABLE dogell_breeds ADD COLUMN allergy_friendliness_boolean INTEGER; -- 0 or 1 for SQLite boolean
ALTER TABLE dogell_breeds ADD COLUMN draft_work_capability_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN good_for_first_time_owners_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN maritime_work_ability_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN military_service_background_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN office_friendly_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN scent_detection_ability_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN search_rescue_potential_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN service_dog_capability_boolean INTEGER;
ALTER TABLE dogell_breeds ADD COLUMN therapy_work_suitability_boolean INTEGER;


