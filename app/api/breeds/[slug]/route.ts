/**
 * API route for getting individual breed details
 * Usage: GET /api/breeds/golden-retriever
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  getUnifiedBreedBySlug, 
  getSimilarUnifiedBreeds 
} from '@/db/queries/unified-breeds';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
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
    
    // Images are already parsed from JSONB
    const images = breed.images || [];
    
    // Return complete breed information
    return NextResponse.json({
      breed: {
        ...breed,
        images
      },
      similar_breeds: similarBreeds,
    });
    
  } catch (error) {
    console.error('Error fetching breed details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breed details' },
      { status: 500 }
    );
  }
}

// Example usage in your Next.js components:
/*
// Fetch breed details
const response = await fetch('/api/breeds/golden-retriever');
const data = await response.json();

console.log(data.breed.name);           // "Golden Retriever"
console.log(data.breed.exercise);       // 4
console.log(data.breed.health_risks);   // Array of health conditions
console.log(data.similar_breeds);       // Array of similar breeds
console.log(data.metadata);             // Data quality information
*/


