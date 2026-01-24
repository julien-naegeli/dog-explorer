/**
 * Breed types - re-exported from data/schema for convenience
 */

export type {
  Rating,
  SizeCategory,
  CoatLength,
  CoatTypeValue,
  CoatType,
  CoatTextureValue,
  CoatTexture,
  BreedType,
  CanonicalActivity,
  Image,
  SourceReference,
  PhysicalStandard,
  SourceConfidence,
  Breed,
  MatchMethod,
  AIReviewStatus,
  BreedNameMapping,
  SourceRow,
  MergeInput,
} from '@/data/schema';

export {
  RatingSchema,
  SizeCategorySchema,
  CoatLengthSchema,
  BreedSchema,
  BreedArraySchema,
  createSlug,
  emptyBreed,
} from '@/data/schema';
