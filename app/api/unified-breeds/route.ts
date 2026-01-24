/**
 * API route for unified breeds list
 * Usage: GET /api/unified-breeds?page=1&pageSize=20&search=golden
 */

import { NextRequest, NextResponse } from 'next/server';
import { getUnifiedBreeds } from '@/db/queries/unified-breeds';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    
    // Filter parameters
    const search = searchParams.get('search') || undefined;
    const size_category = searchParams.get('size_category') || undefined;
    const coat_length = searchParams.get('coat_length') || undefined;
    const breed_type = searchParams.get('breed_type') as 'purebred' | 'mixed' | 'designer' | undefined;
    const hypoallergenic = searchParams.get('hypoallergenic') === 'true' ? true : 
                          searchParams.get('hypoallergenic') === 'false' ? false : undefined;
    
    // Rating filters
    const exercise_min = parseInt(searchParams.get('exercise_min') || '1');
    const exercise_max = parseInt(searchParams.get('exercise_max') || '5');
    const shedding_min = parseInt(searchParams.get('shedding_min') || '1');
    const shedding_max = parseInt(searchParams.get('shedding_max') || '5');
    const grooming_min = parseInt(searchParams.get('grooming_min') || '1');
    const grooming_max = parseInt(searchParams.get('grooming_max') || '5');
    const trainability_min = parseInt(searchParams.get('trainability_min') || '1');
    const trainability_max = parseInt(searchParams.get('trainability_max') || '5');
    const lifespan_min = parseInt(searchParams.get('lifespan_min') || '5');
    const lifespan_max = parseInt(searchParams.get('lifespan_max') || '20');
    
    // Minimum rating filters
    const good_with_children_min = searchParams.get('good_with_children_min') 
      ? parseInt(searchParams.get('good_with_children_min')!) 
      : undefined;
    const good_with_dogs_min = searchParams.get('good_with_dogs_min')
      ? parseInt(searchParams.get('good_with_dogs_min')!)
      : undefined;
    const apartment_suitable_min = searchParams.get('apartment_suitable_min')
      ? parseInt(searchParams.get('apartment_suitable_min')!)
      : undefined;
    
    // Sort parameters
    const sortBy = searchParams.get('sortBy') || 'canonical_name';
    const sortOrder = (searchParams.get('sortOrder') || 'asc') as 'asc' | 'desc';
    
    // Call query function
    const result = await getUnifiedBreeds({
      page,
      pageSize,
      sortBy,
      sortOrder,
      search,
      size_category: size_category !== 'all' ? size_category : undefined,
      coat_length: coat_length !== 'all' ? coat_length : undefined,
      breed_type,
      hypoallergenic,
      exercise_min,
      exercise_max,
      shedding_min,
      shedding_max,
      grooming_min,
      grooming_max,
      trainability_min,
      trainability_max,
      lifespan_min,
      lifespan_max,
      good_with_children_min,
      good_with_dogs_min,
      apartment_suitable_min,
    });
    
    return NextResponse.json({
      ...result,
      filters: {
        search,
        size_category,
        coat_length,
        breed_type,
        hypoallergenic,
        exercise: [exercise_min, exercise_max],
        shedding: [shedding_min, shedding_max],
        grooming: [grooming_min, grooming_max],
        trainability: [trainability_min, trainability_max],
        lifespan: [lifespan_min, lifespan_max],
        good_with_children_min,
        good_with_dogs_min,
        apartment_suitable_min,
      }
    });
    
  } catch (error) {
    console.error('Error fetching unified breeds:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breeds' },
      { status: 500 }
    );
  }
}




