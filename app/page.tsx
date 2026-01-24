'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent } from "@/components/ui/card";
import { BreedTable } from "@/components/breed/table";
import { BreedFilters, type FilterValues } from "@/components/breed/filters";

interface BreedData {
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

interface ApiResponse {
  breeds: BreedData[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  filters: FilterValues;
}

// Helper to parse a range param from URL
function parseRange(param: string | null, defaultMin: number, defaultMax: number): [number, number] {
  if (!param) return [defaultMin, defaultMax];
  const parts = param.split(',');
  if (parts.length !== 2) return [defaultMin, defaultMax];
  const min = parseInt(parts[0], 10);
  const max = parseInt(parts[1], 10);
  if (isNaN(min) || isNaN(max)) return [defaultMin, defaultMax];
  return [min, max];
}

// Helper to serialize filters to URL params (only non-default values)
function filtersToParams(filters: FilterValues, page: number): URLSearchParams {
  const params = new URLSearchParams();
  
  if (filters.search) params.set('search', filters.search);
  if (filters.size !== 'all') params.set('size', filters.size);
  if (filters.coat_length !== 'all') params.set('coat_length', filters.coat_length);
  
  // Only set range params if they differ from defaults
  if (filters.exercise[0] !== 1 || filters.exercise[1] !== 5) {
    params.set('exercise', `${filters.exercise[0]},${filters.exercise[1]}`);
  }
  if (filters.shedding[0] !== 1 || filters.shedding[1] !== 5) {
    params.set('shedding', `${filters.shedding[0]},${filters.shedding[1]}`);
  }
  if (filters.grooming[0] !== 1 || filters.grooming[1] !== 5) {
    params.set('grooming', `${filters.grooming[0]},${filters.grooming[1]}`);
  }
  if (filters.trainability[0] !== 1 || filters.trainability[1] !== 5) {
    params.set('trainability', `${filters.trainability[0]},${filters.trainability[1]}`);
  }
  if (filters.life_expectancy[0] !== 5 || filters.life_expectancy[1] !== 20) {
    params.set('lifespan', `${filters.life_expectancy[0]},${filters.life_expectancy[1]}`);
  }
  
  if (page > 1) params.set('page', page.toString());
  
  return params;
}

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [breeds, setBreeds] = useState<BreedData[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pageSize = 20;

  // Parse filters from URL search params
  const filters = useMemo<FilterValues>(() => ({
    search: searchParams.get('search') || '',
    size: searchParams.get('size') || 'all',
    coat_length: searchParams.get('coat_length') || 'all',
    exercise: parseRange(searchParams.get('exercise'), 1, 5),
    shedding: parseRange(searchParams.get('shedding'), 1, 5),
    grooming: parseRange(searchParams.get('grooming'), 1, 5),
    trainability: parseRange(searchParams.get('trainability'), 1, 5),
    life_expectancy: parseRange(searchParams.get('lifespan'), 5, 20),
  }), [searchParams]);

  const currentPage = useMemo(() => {
    const page = parseInt(searchParams.get('page') || '1', 10);
    return isNaN(page) || page < 1 ? 1 : page;
  }, [searchParams]);

  // Fetch breeds based on current URL params
  const fetchBreeds = useCallback(async () => {
    setIsLoading(true);
    
    try {
      const apiParams = new URLSearchParams({
        page: currentPage.toString(),
        pageSize: pageSize.toString(),
        search: filters.search,
        size: filters.size,
        coat_length: filters.coat_length,
        exercise_min: filters.exercise[0].toString(),
        exercise_max: filters.exercise[1].toString(),
        shedding_min: filters.shedding[0].toString(),
        shedding_max: filters.shedding[1].toString(),
        grooming_min: filters.grooming[0].toString(),
        grooming_max: filters.grooming[1].toString(),
        trainability_min: filters.trainability[0].toString(),
        trainability_max: filters.trainability[1].toString(),
        lifespan_min: filters.life_expectancy[0].toString(),
        lifespan_max: filters.life_expectancy[1].toString(),
      });

      const response = await fetch(`/api/breeds?${apiParams}`);
      if (!response.ok) {
        throw new Error('Failed to fetch breeds');
      }

      const data: ApiResponse = await response.json();
      setBreeds(data.breeds);
      setTotalCount(data.totalCount);
    } catch (error) {
      console.error('Error fetching breeds:', error);
      setBreeds([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [filters, currentPage, pageSize]);

  // Update URL when filters change
  const updateUrl = useCallback((newFilters: FilterValues, page: number) => {
    const params = filtersToParams(newFilters, page);
    const queryString = params.toString();
    router.push(queryString ? `?${queryString}` : '/', { scroll: false });
  }, [router]);

  // Handle filter changes with debouncing for search
  const handleFiltersChange = useCallback((newFilters: FilterValues) => {
    // Clear existing debounce timer
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    // Debounce search input, immediate for other filters
    const isSearchChange = newFilters.search !== filters.search;
    const delay = isSearchChange ? 300 : 0;
    
    debounceRef.current = setTimeout(() => {
      updateUrl(newFilters, 1); // Reset to page 1 on filter change
    }, delay);
  }, [filters.search, updateUrl]);

  const handlePageChange = useCallback((page: number) => {
    updateUrl(filters, page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [filters, updateUrl]);

  const handleReset = useCallback(() => {
    router.push('/', { scroll: false });
  }, [router]);

  // Fetch breeds when URL params change
  useEffect(() => {
    fetchBreeds();
  }, [fetchBreeds]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <main className="container mx-auto px-6 py-8">
      {/* Results Table with Integrated Filters */}
      <Card>
        <CardContent className="p-6">
          {/* Inline Filters */}
          <BreedFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onReset={handleReset}
            isLoading={isLoading}
          />
          
          {/* Table */}
          <div className="pt-4">
            <BreedTable
              breeds={breeds}
              totalCount={totalCount}
              currentPage={currentPage}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
