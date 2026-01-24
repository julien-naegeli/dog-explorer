/**
 * API route for getting individual unified breed details
 * Usage: GET /api/unified-breeds/golden-retriever
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  getUnifiedBreedBySlug, 
  getSimilarUnifiedBreeds 
} from '@/db/queries/unified-breeds';

interface Params {
  slug: string;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<Params> }
) {
  try {
    const { slug } = await params;
    
    if (!slug) {
      return NextResponse.json(
        { error: 'Breed slug is required' },
        { status: 400 }
      );
    }
    
    // Get breed details and similar breeds in parallel
    const [breed, similarBreeds] = await Promise.all([
      getUnifiedBreedBySlug(slug),
      getSimilarUnifiedBreeds(slug, 5)
    ]);
    
    if (!breed) {
      return NextResponse.json(
        { error: 'Breed not found' },
        { status: 404 }
      );
    }
    
    // Return complete breed information
    return NextResponse.json({
      breed,
      similar_breeds: similarBreeds,
      metadata: {
        sources: breed.sources,
        source_confidence: breed.source_confidence,
      }
    });
    
  } catch (error) {
    console.error('Error fetching breed details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breed details' },
      { status: 500 }
    );
  }
}




