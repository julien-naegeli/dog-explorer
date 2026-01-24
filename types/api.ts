/**
 * API response types
 */

export interface BreedListItem {
  id: number;
  name: string;
  slug: string;
  size: string | null;
  exercise: number | null;
  shedding: number | null;
  grooming: number | null;
  trainability: number | null;
  coat_length: string | null;
  life_expectancy_min: number | null;
  life_expectancy_max: number | null;
  images: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
}

export interface BreedListResponse {
  breeds: BreedListItem[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  filters?: {
    search?: string;
    size?: string;
    coat_length?: string;
    exercise?: [number, number];
    shedding?: [number, number];
    grooming?: [number, number];
    trainability?: [number, number];
    life_expectancy?: [number, number];
  };
}

export interface SearchResult {
  id: number;
  name: string;
  slug: string;
  size: string | null;
  images: string | null;
  match_type?: 'name' | 'content';
  excerpt?: string | null;
  content_type?: string | null;
}

export interface SearchResponse {
  results: SearchResult[];
  total?: number;
  query?: string;
}

export interface BreedStatsResponse {
  total_breeds: number;
  purebreds?: number;
  mixed_breeds?: number;
  hypoallergenic?: number;
}

export interface ApiError {
  error: string;
  message?: string;
  status?: number;
}
