/**
 * Filter types used across the application
 */

export interface FilterValues {
  search: string;
  size: string;
  exercise: [number, number];
  shedding: [number, number];
  grooming: [number, number];
  trainability: [number, number];
  coat_length: string;
  life_expectancy: [number, number];
}

export interface BreedFilters {
  search?: string;
  size?: string;
  coat_length?: string;
  exercise_min?: number;
  exercise_max?: number;
  shedding_min?: number;
  shedding_max?: number;
  grooming_min?: number;
  grooming_max?: number;
  trainability_min?: number;
  trainability_max?: number;
  lifespan_min?: number;
  lifespan_max?: number;
}

export interface BreedListParams extends BreedFilters {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const defaultFilterValues: FilterValues = {
  search: '',
  size: 'all',
  exercise: [1, 5],
  shedding: [1, 5],
  grooming: [1, 5],
  trainability: [1, 5],
  coat_length: 'all',
  life_expectancy: [5, 20],
};
