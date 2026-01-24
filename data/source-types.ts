/**
 * TypeScript interfaces for raw breed data from different sources
 */

// Base interface for all sources
export interface BaseBreedData {
  source: string;
  url: string;
  original_name: string;
  images: string[];
  fields: Record<string, unknown>;
  text?: string;
}

// AKC-specific interfaces
export interface AKCTrait {
  id: string;
  title: string;
  type: 'radio' | 'checkbox';
  score: number | null;
  description: string;
  low_label?: string;
  high_label?: string;
  choices?: string[];
  selected?: string[];
}

export interface AKCHealthSections {
  parent_club_health_statement_link?: string;
  recommended_tests?: string[];
}

export interface AKCRelatedBreed {
  name: string;
  url: string;
  temperament: string;
  image: string;
}

export interface AKCBreedFields {
  name_ld: string;
  description_ld: string;
  group: string;
  health_sections: AKCHealthSections;
  'key details': {
    health: string;
    nutrition: string;
    grooming: string;
    exercise: string;
    training: string;
  };
  traits_all: AKCTrait[];
  related_breeds: AKCRelatedBreed[];
  'about the breed': string;
  [key: string]: unknown;
}

export interface AKCBreedData extends BaseBreedData {
  source: 'akc';
  fields: AKCBreedFields;
}

// Kennel Club UK interfaces
export interface KennelClubUKBreedStandard {
  'General appearance': string;
  Characteristics: string;
  Temperament: string;
  'Head and skull': string;
  Eyes: string;
  Ears: string;
  Mouth: string;
  Neck: string;
  Forequarters: string;
  Body: string;
  Hindquarters: string;
  Feet: string;
  Tail: string;
  'Gait/movement': string;
  Coat: string;
  Colour: string;
  Size: string;
  Faults: string;
  Note: string;
  '*Note for prospective puppy buyers': string;
}

export interface KennelClubUKBreedFields {
  group: string;
  Size: string;
  Exercise: string;
  'Size of home': string;
  Grooming: string;
  'Coat length': string;
  Sheds: string;
  Lifespan: string;
  'Vulnerable native breed': string;
  'Town or country': string;
  'Size of garden': string;
  breed_category: string;
  breed_tagline: string;
  about: string;
  colors: string[];
  breed_standard: KennelClubUKBreedStandard;
  [key: string]: unknown;
}

export interface KennelClubUKBreedData extends BaseBreedData {
  source: 'kennelclub_uk';
  fields: KennelClubUKBreedFields;
}

// WagWalking interfaces
export interface WagWalkingFoodInfo {
  cups_per_day: string;
  daily_cost: string;
  monthly_cost: string;
}

export interface WagWalkingGrowthData {
  age: string;
  male: { height: string; weight: string };
  female: { height: string; weight: string };
}

export interface WagWalkingMixBreed {
  name: string;
  image: string;
  role: 'primary' | 'secondary';
}

export interface WagWalkingBreedFields {
  name_ld: string;
  'breed overview': string;
  'eye colors'?: string[];
  'nose colors'?: string[];
  'coat colors'?: string[];
  'coat texture'?: string;
  brushes?: string[];
  'brushing frequency': string;
  'coat length': string;
  'coat density': string;
  'activity level': string;
  'rec walk mileage per week'?: string;
  'minutes of activity per day': string;
  'weight range': string;
  'height range': string;
  'origin regions': string;
  purpose: string;
  'date of origin': string;
  ancestry: string;
  'food consumption'?: string;
  lifespan: string;
  weight: string;
  height: string;
  food?: WagWalkingFoodInfo;
  'average size': {
    male: { height: string; weight: string };
    female: { height: string; weight: string };
  };
  growth_by_month?: WagWalkingGrowthData[];
  mix_of?: WagWalkingMixBreed[];
  'key details': {
    'breed history': string;
    'breed appearance': string;
    temperament: string;
    'activity requirements': string;
    description_ld: string;
  };
  [key: string]: unknown;
}

export interface WagWalkingBreedData extends BaseBreedData {
  source: 'wagwalking';
  fields: WagWalkingBreedFields;
}

// GoodDog interfaces
export interface GoodDogScorecard {
  affectionate_with_family: number;
  watchdog_level: number;
  playfulness: number;
  adaptability: number;
  social_needs: number;
  temperament: number;
  intelligence: number;
  good_with_dogs: number;
  good_with_kids: number;
  good_with_pets: number;
  good_with_strangers: number;
  good_service_dog: number;
  good_for_apartments: number;
  barking_level: number;
  height: string;
  size: string;
  colors: string[] | null;
  coat_texture: string | null;
  coat_type: string | null;
  coat_length: string | null;
  trainability: number;
  exercise_needs: number;
  exercise_time: string;
  mental_exercise_needs: number;
  favorite_activities: string[] | null;
  grooming_needs: number;
  brushing_frequency: string;
  needs_professional_grooming: boolean;
  drooling_level: number;
  health_issues: string[] | null;
  bred_for: string[] | null;
  country_of_origin: string;
  popularity_level: number;
}

export interface GoodDogRelatedBreed {
  name: string;
  url: string;
}

export interface GoodDogBreedFields {
  description_ld: string;
  related_breeds: GoodDogRelatedBreed[];
  lifespan_years_range: [number, number];
  temperament_list: string[];
  scorecard: GoodDogScorecard;
  at_a_glance: Record<string, unknown>;
  'key details': Record<string, string>;
  [key: string]: unknown;
}

export interface GoodDogBreedData extends BaseBreedData {
  source: 'gooddog';
  fields: GoodDogBreedFields;
}

// Chewy interfaces (to be expanded based on analysis)
export interface ChewyBreedFields {
  description_ld: string;
  // Add more fields as we analyze the structure
  [key: string]: unknown;
}

export interface ChewyBreedData extends BaseBreedData {
  source: 'chewy';
  fields: ChewyBreedFields;
}

// Dogell interfaces
export interface DogellBreedFields {
  'activity requirement / exercise need': string;
  'affection level': string;
  'akc classification': string;
  'allergy friendliness': string;
  'alone time tolerance': string;
  'apartment adaptability': string;
  availability: string;
  'average height': string;
  'average lifespan': string;
  'average weight': string;
  'barking frequency': string;
  'bathing needs': string;
  'bite risk assessment': string;
  'bite strength rating': string;
  'breed classification': string;
  breed_type: string;
  'breeding frequency': string;
  'cat friendly': string;
  'child compatibility': string;
  'climate tolerance': string;
  'coat characteristics': string;
  'coat colors': string[];
  'common names & aliases': string;
  'dog friendly': string;
  'draft work capability': string;
  'drooling tendency': string;
  'energy rating': string;
  'fci classification': string;
  'food consumption': string;
  'good for first time owners': string;
  'grooming requirements': string;
  group: string;
  'health concerns': string;
  'health problems': string;
  height: string;
  hypoallergenic: boolean;
  'impulse to wander or roam': string;
  'intelligence rating': string;
  'kennel club recognition': string;
  'lifestyle adaptability': string;
  'maritime work ability': string;
  'military service background': string;
  'mouthing tendency': string;
  'obesity tendency': string;
  'office friendly': string;
  origin: string;
  parent_breeds: string[];
  'personality traits': string;
  'pet compatibility': string;
  'playful nature': string;
  'popularity rank': string;
  'pregnancy duration': string;
  'prey drive': string;
  'price range': string;
  'puppy litter size': string;
  reviews: string;
  'scent detection ability': string;
  'search & rescue potential': string;
  'senior citizens friendly': string;
  'sensitivity level': string;
  'service dog capability': string;
  'shedding level': string;
  'size classification': string;
  'sleeping need': string;
  'social needs': string;
  'stinkiness rating': string;
  'stranger friendly': string;
  'territorial protection': string;
  'therapy work suitability': string;
  'training difficulty': string;
  'vet care frequency': string;
  'watchdog rating': string;
  'weight statistics': string;
  [key: string]: unknown;
}

export interface DogellBreedData extends BaseBreedData {
  source: 'dogell';
  fields: DogellBreedFields;
}

// DogTime interfaces
export interface DogtimeBreedFields {
  adaptability: number;
  'adaptability (rating)': string;
  'adapts well to apartment living': number;
  'adapts well to apartment living (rating)': string;
  'all-around friendliness': number;
  'all-around friendliness (rating)': string;
  'best family dogs': number;
  'best family dogs (rating)': string;
  'dog friendly': number;
  'dog friendly (rating)': string;
  'drooling potential': number;
  'drooling potential (rating)': string;
  'easy to groom': number;
  'easy to groom (rating)': string;
  'easy to train': number;
  'easy to train (rating)': string;
  'exercise needs': number;
  'exercise needs (rating)': string;
  'friendly toward strangers': number;
  'friendly toward strangers (rating)': string;
  'general health': number;
  'general health (rating)': string;
  'good for novice dog owners': number;
  'good for novice dog owners (rating)': string;
  'health and grooming needs': number;
  'health and grooming needs (rating)': string;
  'high energy level': number;
  'high energy level (rating)': string;
  intelligence: number;
  'intelligence (rating)': string;
  intensity: number;
  'intensity (rating)': string;
  'kid-friendly': number;
  'kid-friendly (rating)': string;
  'potential for mouthiness': number;
  'potential for mouthiness (rating)': string;
  'potential for playfulness': number;
  'potential for playfulness (rating)': string;
  'potential for weight gain': number;
  'potential for weight gain (rating)': string;
  'prey drive': number;
  'prey drive (rating)': string;
  'sensitivity level': number;
  'sensitivity level (rating)': string;
  shedding: number;
  'shedding (rating)': string;
  size: number;
  'size (rating)': string;
  'tendency to bark or howl': number;
  'tendency to bark or howl (rating)': string;
  'tolerates being alone': number;
  'tolerates being alone (rating)': string;
  'tolerates cold weather': number;
  'tolerates cold weather (rating)': string;
  'tolerates hot weather': number;
  'tolerates hot weather (rating)': string;
  trainability: number;
  'trainability (rating)': string;
  'wanderlust potential': number;
  'wanderlust potential (rating)': string;
  // Taxonomy and mix breed fields
  taxonomy_tags?: string[];
  mix_tags?: string[];
  parent_breeds?: string[];
  is_mix_breed?: boolean;
  [key: string]: unknown;
}

export interface DogtimeBreedData extends BaseBreedData {
  source: 'dogtime';
  fields: DogtimeBreedFields;
}

// Union type for all breed data
export type RawBreedData = 
  | AKCBreedData 
  | KennelClubUKBreedData 
  | WagWalkingBreedData 
  | GoodDogBreedData 
  | ChewyBreedData
  | DogellBreedData
  | DogtimeBreedData;

// Processed breed interfaces (after normalization)
export interface ProcessedBreed {
  slug: string;
  name: string;
  size: 'toy' | 'small' | 'medium' | 'large' | 'giant';
  exercise: 1 | 2 | 3 | 4 | 5;
  shedding: 1 | 2 | 3 | 4 | 5;
  grooming: 1 | 2 | 3 | 4 | 5;
  trainability: 1 | 2 | 3 | 4 | 5;
  coat_length: 'hairless' | 'short' | 'medium' | 'long' | 'double';
  life_expectancy_years: [number, number];
  sources: string[];
}

// Helper interface for source-specific extracted data
export interface ExtractedBreedData {
  source: string;
  original_name: string;
  url: string;
  exercise?: number;
  shedding?: number;
  grooming?: number;
  trainability?: number;
  size_category?: string;
  size_weight_range?: string;
  weight_range_male?: [number, number]; // pounds
  weight_range_female?: [number, number]; // pounds
  height_range_male?: [number, number]; // inches
  height_range_female?: [number, number]; // inches
  walk_mileage_per_week?: number;
  activity_minutes_per_day?: number;
  coat_length?: string;
  coat_type?: string[];
  lifespan_range?: [number, number];
  lifespan_description?: string;
  group?: string;
  // NEW: Additional fields from Wagwalking
  purpose?: string;
  origin_regions?: string;
  coat_texture?: string;
  coat_density?: string;
  brushing_frequency?: string;
  health_risks?: string[];
  health_tests?: string[];
  mix_parents?: WagWalkingMixBreed[]; // For mixed breeds from WagWalking
  content_sections?: Record<string, string>; // Rich text content by section
  images: string[];
  raw_data: Record<string, unknown>;
}
