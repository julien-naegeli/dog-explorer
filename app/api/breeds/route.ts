import { NextRequest, NextResponse } from 'next/server';
import { getBreeds } from '@/db/queries/breeds';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');
    
    // Filter parameters
    const search = searchParams.get('search') || undefined;
    const size = searchParams.get('size') || 'all';
    const coat_length = searchParams.get('coat_length') || 'all';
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
    
    // Sort parameters
    const sortBy = searchParams.get('sortBy') || 'name';
    const sortOrder = (searchParams.get('sortOrder') || 'asc') as 'asc' | 'desc';
    
    // Call Supabase query function
    const result = await getBreeds({
      page,
      pageSize,
      sortBy,
      sortOrder,
      search,
      size: size !== 'all' ? size : undefined,
      coat_length: coat_length !== 'all' ? coat_length : undefined,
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
    });
    
    return NextResponse.json({
      ...result,
      filters: {
        search,
        size,
        coat_length,
        exercise: [exercise_min, exercise_max],
        shedding: [shedding_min, shedding_max],
        grooming: [grooming_min, grooming_max],
        trainability: [trainability_min, trainability_max],
        life_expectancy: [lifespan_min, lifespan_max]
      }
    });
    
  } catch (error) {
    console.error('Error fetching breeds:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breeds' },
      { status: 500 }
    );
  }
}