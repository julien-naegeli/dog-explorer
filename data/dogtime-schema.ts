import { z } from 'zod';

/**
 * Zod Schema for DogTime.com breed data extraction
 * 
 * This schema supports TWO types of DogTime breed pages:
 * 
 * 1. **Ratings-based pages** (e.g., Mastiff, Afghan Hound):
 *    - Structured with 1-5 star ratings for traits
 *    - Consistent selectors for numeric data extraction
 *    - Rating objects: adaptability, friendliness, health_grooming, trainability, exercise
 * 
 * 2. **Prose-based pages** (e.g., Labrador Retriever, Golden Retriever):
 *    - Descriptive paragraphs and bullet lists instead of ratings
 *    - Gender-specific measurements (male_measurements, female_measurements)
 *    - Behavioral traits as lists (behavioral_traits, training_tips)
 *    - Detailed physical descriptions (physical_features, coat_description)
 *    - Temperament descriptions (temperament_description)
 *    - Lifecycle information (lifecycle.calm_down_age)
 *    - Feeding guidelines (feeding.portion_guidelines)
 *    - Cost information (cost.puppy_price, cost.adoption_fee)
 * 
 * The schema captures all available information including:
 * - Basic breed info (name, description, history)
 * - Physical characteristics (size, weight, height, coat, colors)
 * - Temperament and personality traits (ratings OR prose)
 * - Health information and common issues
 * - Mix breed information (parent breeds, taxonomy)
 * - Care requirements
 * - Lifecycle and maturity information
 * - Feeding and nutrition guidelines
 * - Cost and pricing information
 * 
 * Usage with Stagehand:
 * ```typescript
 * import { DogTimeBreedSchema } from './data/dogtime-schema';
 * 
 * const result = await stagehand.extract({
 *   instruction: "Extract breed information...",
 *   schema: DogTimeBreedSchema
 * });
 * ```
 */

export const DogTimeBreedSchema = z.object({
  // Page Type Detection
  page_type: z.enum(['ratings', 'prose']).optional().describe('Type of page structure: ratings-based or prose-based'),
  
  // Basic Information
  name: z.string().describe('Official breed name'),
  description: z.string().describe('Description of the breed (paragraphs before quick facts)'),
  origin: z.string().describe('Country of origin'),
  also_known_as: z.array(z.string()).optional().describe('Alternative names for the breed'),
  breed_group: z.string().describe('Breed group classification (e.g., Hybrid, Sporting Dogs, Herding Dogs)'),
  
  overview: z.string().describe('Overview of the breed'),
  history: z.string().describe('History of the breed'),
  size: z.string().describe('Description of the size of the breed'),
  personality: z.string().describe('Description of the personality of the breed'),
  care: z.string().describe('Description of the care of the breed'),
  coat_color_and_grooming: z.string().optional().describe('Description of the coat color and grooming of the breed'),
  children_and_other_pets: z.string().describe('Description of the children and other pets of the breed'),
  rescue_groups: z.string().describe('Description of the rescue groups of the breed'),
  
  // Physical Characteristics
  weight: z.object({
    min: z.number().describe('Minimum weight in pounds'),
    max: z.number().describe('Maximum weight in pounds'),
  }).optional().describe('Weight range in pounds'),
  
  height: z.object({
    min: z.number().describe('Minimum height in inches'),
    max: z.number().describe('Maximum height in inches'),
  }).optional().describe('Height range in inches'),
  
  lifespan: z.object({
    min: z.number().int().describe('Minimum lifespan in years'),
    max: z.number().int().describe('Maximum lifespan in years'),
  }).optional().describe('Expected lifespan range'),
  
  // Gender-specific measurements (for prose-based pages)
  male_measurements: z.object({
    height: z.object({
      min: z.number().optional().describe('Minimum height in inches'),
      max: z.number().optional().describe('Maximum height in inches'),
    }).optional(),
    weight: z.object({
      min: z.number().optional().describe('Minimum weight in pounds'),
      max: z.number().optional().describe('Maximum weight in pounds'),
    }).optional(),
  }).optional().describe('Male-specific height and weight ranges'),
  
  female_measurements: z.object({
    height: z.object({
      min: z.number().optional().describe('Minimum height in inches'),
      max: z.number().optional().describe('Maximum height in inches'),
    }).optional(),
    weight: z.object({
      min: z.number().optional().describe('Minimum weight in pounds'),
      max: z.number().optional().describe('Maximum weight in pounds'),
    }).optional(),
  }).optional().describe('Female-specific height and weight ranges'),
  
  size_variants: z.array(z.object({
    variant: z.enum([
      'toy', 'miniature', 'mini', 'small', 'small-standard',
      'medium', 'standard', 'large', 'large-standard', 'extra-large', 'giant'
    ]).describe('Size variant name'),
    description: z.string().optional(),
  })).optional().describe('Multiple size variants if the breed comes in different sizes'),
  
  coat: z.object({
    length: z.enum(['hairless', 'short', 'medium', 'long', 'very-long'])
      .optional()
      .describe('Coat length'),
    texture: z.enum(['smooth', 'wavy', 'curly', 'wiry', 'silky', 'double', 'corded', 'straight', 'fine'])
      .optional()
      .describe('Coat texture'),
    colors: z.array(z.string())
      .optional()
      .describe('Available coat colors'),
    hypoallergenic: z.boolean()
      .optional()
      .describe('Whether the breed is considered hypoallergenic'),
  }).optional().describe('Coat characteristics'),
  
  // Detailed descriptions from prose-based pages
  coat_description: z.object({
    texture_description: z.string().optional().describe('Detailed description of coat texture'),
    color_variations: z.array(z.object({
      color: z.string().describe('Color name (e.g., black, yellow, chocolate)'),
      description: z.string().optional().describe('Description of the color variation'),
    })).optional().describe('Detailed color variations and descriptions'),
    characteristics: z.array(z.string()).optional().describe('List of coat characteristics (e.g., water-resistant, double coat, dense)'),
  }).optional().describe('Detailed coat information from prose pages'),
  
  // Behavioral traits from prose-based pages
  behavioral_traits: z.array(z.string())
    .optional()
    .describe('List of behavioral and temperament traits as bullet points from prose pages (e.g., "Friendly", "Outgoing", "Eager to Please")'),
  
  // Detailed temperament description
  temperament_description: z.string()
    .optional()
    .describe('Detailed prose description of the breed\'s temperament and personality from prose pages'),
  
  // Training and socialization from prose-based pages
  training_tips: z.array(z.string())
    .optional()
    .describe('List of training tips and recommendations from prose pages'),
  
  training_socialization_description: z.string()
    .optional()
    .describe('Detailed description of training and socialization needs from prose pages'),
  
  // Physical features from prose-based pages
  physical_features: z.object({
    build_description: z.string().optional().describe('Description of overall build (e.g., "medium-sized, muscular, athletic")'),
    head_description: z.string().optional().describe('Description of head and face'),
    ears_description: z.string().optional().describe('Description of ears'),
    tail_description: z.string().optional().describe('Description of tail'),
    paws_description: z.string().optional().describe('Description of paws (e.g., webbed)'),
    distinguishing_features: z.array(z.string()).optional().describe('List of distinguishing physical features'),
  }).optional().describe('Detailed physical features from prose pages'),
  
  // Characteristic Ratings (all 1-5 scale)
  adaptability: z.object({
    overall: z.number().int().min(1).max(5).optional().describe('Overall adaptability'),
    apartment_living: z.number().int().min(1).max(5).optional().describe('Adapts well to apartment living'),
    novice_owners: z.number().int().min(1).max(5).optional().describe('Good for novice dog owners'),
    sensitivity_level: z.number().int().min(1).max(5).optional().describe('Sensitivity level'),
    tolerates_alone: z.number().int().min(1).max(5).optional().describe('Tolerates being alone'),
    tolerates_cold: z.number().int().min(1).max(5).optional().describe('Tolerates cold weather'),
    tolerates_hot: z.number().int().min(1).max(5).optional().describe('Tolerates hot weather'),
  }).optional().describe('Adaptability characteristics (1-5 ratings)'),
  
  friendliness: z.object({
    overall: z.number().int().min(1).max(5).optional().describe('Overall friendliness'),
    family_friendly: z.number().int().min(1).max(5).optional().describe('Best family dogs'),
    kid_friendly: z.number().int().min(1).max(5).optional().describe('Kid-friendly'),
    dog_friendly: z.number().int().min(1).max(5).optional().describe('Dog friendly'),
    stranger_friendly: z.number().int().min(1).max(5).optional().describe('Friendly toward strangers'),
  }).optional().describe('Friendliness characteristics (1-5 ratings)'),
  
  health_grooming: z.object({
    overall: z.number().int().min(1).max(5).optional().describe('Overall health and grooming'),
    shedding: z.number().int().min(1).max(5).optional().describe('Shedding level'),
    drooling: z.number().int().min(1).max(5).optional().describe('Drooling potential'),
    easy_to_groom: z.number().int().min(1).max(5).optional().describe('Easy to groom'),
    general_health: z.number().int().min(1).max(5).optional().describe('General health'),
    weight_gain_potential: z.number().int().min(1).max(5).optional().describe('Potential for weight gain'),
    size: z.number().int().min(1).max(5).optional().describe('Size'),
  }).optional().describe('Health and grooming characteristics (1-5 ratings)'),
  
  trainability: z.object({
    overall: z.number().int().min(1).max(5).optional().describe('Overall trainability'),
    easy_to_train: z.number().int().min(1).max(5).optional().describe('Easy to train'),
    intelligence: z.number().int().min(1).max(5).optional().describe('Intelligence'),
    mouthiness: z.number().int().min(1).max(5).optional().describe('Potential for mouthiness'),
    prey_drive: z.number().int().min(1).max(5).optional().describe('Prey drive'),
    barking_tendency: z.number().int().min(1).max(5).optional().describe('Tendency to bark or howl'),
    wanderlust: z.number().int().min(1).max(5).optional().describe('Wanderlust potential'),
  }).optional().describe('Trainability characteristics (1-5 ratings)'),
  
  exercise: z.object({
    overall: z.number().int().min(1).max(5).optional().describe('Overall exercise needs'),
    high_energy_level: z.number().int().min(1).max(5).optional().describe('High energy level'),
    intensity: z.number().int().min(1).max(5).optional().describe('Intensity'),
    exercise_needs: z.number().int().min(1).max(5).optional().describe('Exercise needs'),
    potential_for_playfulness: z.number().int().min(1).max(5).optional().describe('Potential for playfulness'),
  }).optional().describe('Exercise needs (1-5 ratings)'),
  
  
  highlights: z.array(z.object({
    title: z.string().describe('Highlight title (e.g., "Striking Appearance", "Friendly and Outgoing")'),
    description: z.string().describe('Detailed description of the highlight'),
  })).optional().describe('Key highlights of the breed with title and description'),
  
  // Health Information
  health_issues: z.array(z.object({
    name: z.string().describe('Name of the health condition'),
    description: z.string().optional().describe('Description of the condition'),
    severity: z.enum(['common', 'occasional', 'rare']).optional().describe('How common is this issue'),
  })).optional().describe('Common health issues'),
  
  health_summary: z.string()
    .optional()
    .describe('General health information summary'),
  
  // Lifecycle and Maturity Information
  lifecycle: z.object({
    calm_down_age: z.string().optional().describe('Age or timeframe when breed typically starts to calm down (e.g., "2-3 years", "after puppyhood")'),
    maturity_description: z.string().optional().describe('Description of the breed\'s maturity timeline and behavior changes'),
  }).optional().describe('Lifecycle and maturity information from prose pages'),
  
  // Feeding and Nutrition (can be string or structured object)
  feeding: z.union([
    z.string(),
    z.object({
      portion_guidelines: z.string().optional().describe('Daily food portion guidelines and recommendations'),
      feeding_frequency: z.string().optional().describe('How often the breed should be fed'),
      dietary_notes: z.string().optional().describe('Special dietary considerations or notes'),
      nutrition_description: z.string().optional().describe('General nutrition and feeding information'),
    })
  ]).optional().describe('Feeding and nutrition information from prose pages'),
  
  // Cost Information (from prose pages)
  cost: z.object({
    puppy_price: z.object({
      min: z.number().optional().describe('Minimum puppy price in USD'),
      max: z.number().optional().describe('Maximum puppy price in USD'),
      description: z.string().optional().describe('Description of price factors (lineage, breeder, quality)'),
    }).optional().describe('Puppy purchase price range'),
    adoption_fee: z.object({
      min: z.number().optional().describe('Minimum adoption fee in USD'),
      max: z.number().optional().describe('Maximum adoption fee in USD'),
    }).optional().describe('Adoption or rescue fee range'),
    cost_factors: z.array(z.string()).optional().describe('Factors that affect cost (e.g., "breeder location", "championship bloodline", "show quality")'),
  }).optional().describe('Cost information from prose pages'),
  
  // Mix Breed Information
  mix_info: z.object({
    is_mix: z.boolean().describe('Whether this is a mix/hybrid breed'),
    parent_breeds: z.array(z.string()).optional().describe('Parent breeds for mix breeds'),
    generation: z.string().optional().describe('Generation (F1, F1B, F2, etc.) for designer mixes'),
  }).optional().describe('Mix breed information'),

  // Additional Information
  taxonomy_tags: z.array(z.string())
    .optional()
    .describe('All taxonomy tags from the page'),
  
  notable_facts: z.array(z.string())
    .optional()
    .describe('Interesting or notable facts about the breed'),
});

// TypeScript type inferred from Zod schema
export type DogTimeBreed = z.infer<typeof DogTimeBreedSchema>;
