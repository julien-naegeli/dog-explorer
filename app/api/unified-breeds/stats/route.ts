/**
 * API route for unified breeds statistics
 * Usage: GET /api/unified-breeds/stats
 */

import { NextResponse } from 'next/server';
import { getUnifiedBreedStats } from '@/db/queries/unified-breeds';

export async function GET() {
  try {
    const stats = await getUnifiedBreedStats();
    
    return NextResponse.json(stats);
    
  } catch (error) {
    console.error('Error fetching breed stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch breed statistics' },
      { status: 500 }
    );
  }
}




