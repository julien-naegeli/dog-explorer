-- Migration: Add comprehensive rating and boolean fields to new_breeds table
-- Based on analysis of all source tables with priority-based deduplication

-- Core behavior ratings (1-5 scale)
ALTER TABLE new_breeds ADD COLUMN energy_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN shedding_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN grooming_frequency INTEGER;
ALTER TABLE new_breeds ADD COLUMN trainability_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN barking_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN drooling_level INTEGER;

-- Social behavior ratings (1-5 scale)
ALTER TABLE new_breeds ADD COLUMN affectionate_with_family INTEGER;
ALTER TABLE new_breeds ADD COLUMN good_with_young_children INTEGER;
ALTER TABLE new_breeds ADD COLUMN good_with_other_dogs INTEGER;
ALTER TABLE new_breeds ADD COLUMN openness_to_strangers INTEGER;
ALTER TABLE new_breeds ADD COLUMN playfulness_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN watchdog_protective_nature INTEGER;

-- Adaptability and intelligence (1-5 scale)
ALTER TABLE new_breeds ADD COLUMN adaptability_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN mental_stimulation_needs INTEGER;
ALTER TABLE new_breeds ADD COLUMN intelligence_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN apartment_adaptability INTEGER;
ALTER TABLE new_breeds ADD COLUMN social_needs INTEGER;

-- Health and training (1-5 scale)  
ALTER TABLE new_breeds ADD COLUMN general_health INTEGER;
ALTER TABLE new_breeds ADD COLUMN good_for_novice_owners INTEGER;
ALTER TABLE new_breeds ADD COLUMN sensitivity_level INTEGER;

-- Dogell-exclusive rating fields (1-5 scale)
ALTER TABLE new_breeds ADD COLUMN affection_level INTEGER;
ALTER TABLE new_breeds ADD COLUMN alone_time_tolerance INTEGER;
ALTER TABLE new_breeds ADD COLUMN availability INTEGER;
ALTER TABLE new_breeds ADD COLUMN bite_strength INTEGER;
ALTER TABLE new_breeds ADD COLUMN cat_friendly INTEGER;
ALTER TABLE new_breeds ADD COLUMN impulse_to_wander_or_roam INTEGER;
ALTER TABLE new_breeds ADD COLUMN mouthing_tendency INTEGER;
ALTER TABLE new_breeds ADD COLUMN obesity_tendency INTEGER;
ALTER TABLE new_breeds ADD COLUMN pet_compatibility INTEGER;
ALTER TABLE new_breeds ADD COLUMN prey_drive INTEGER;
ALTER TABLE new_breeds ADD COLUMN senior_citizens_friendly INTEGER;
ALTER TABLE new_breeds ADD COLUMN sleeping_need INTEGER;
ALTER TABLE new_breeds ADD COLUMN territorial_protection INTEGER;
ALTER TABLE new_breeds ADD COLUMN user_ratings INTEGER;

-- Dogell-exclusive boolean fields
ALTER TABLE new_breeds ADD COLUMN allergy_friendliness BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN draft_work_capability BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN maritime_work_ability BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN military_service_background BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN office_friendly BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN scent_detection_ability BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN search_rescue_potential BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN service_dog_capability BOOLEAN;
ALTER TABLE new_breeds ADD COLUMN therapy_work_suitability BOOLEAN;

-- Create indexes for performance on commonly filtered fields
CREATE INDEX IF NOT EXISTS idx_new_breeds_energy_level ON new_breeds(energy_level);
CREATE INDEX IF NOT EXISTS idx_new_breeds_shedding_level ON new_breeds(shedding_level);
CREATE INDEX IF NOT EXISTS idx_new_breeds_grooming_frequency ON new_breeds(grooming_frequency);
CREATE INDEX IF NOT EXISTS idx_new_breeds_trainability_level ON new_breeds(trainability_level);
CREATE INDEX IF NOT EXISTS idx_new_breeds_good_with_children ON new_breeds(good_with_young_children);
CREATE INDEX IF NOT EXISTS idx_new_breeds_apartment_adaptability ON new_breeds(apartment_adaptability);


