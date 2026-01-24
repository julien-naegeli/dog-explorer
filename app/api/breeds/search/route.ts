/**
 * Fast search API for breed autocomplete
 * Usage: GET /api/breeds/search?q=golden&limit=10
 */

import { NextRequest, NextResponse } from 'next/server';
import { searchUnifiedBreeds } from '@/db/queries/unified-breeds';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '10');

    if (query.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const results = await searchUnifiedBreeds(query, limit);
    
    return NextResponse.json({ results });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ results: [], error: 'Search failed' }, { status: 500 });
  }
}

