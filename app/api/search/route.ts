import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/db/client';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');
  const contentType = searchParams.get('type');
  const limit = parseInt(searchParams.get('limit') || '20');

  if (!query || query.length < 2) {
    return NextResponse.json({ error: 'Query must be at least 2 characters' }, { status: 400 });
  }

  try {
    // Build content query with optional content type filter
    let contentQueryBuilder = supabase
      .from('breed_content')
      .select(`
        breed_id,
        content,
        content_type,
        breeds!inner (
          id,
          name,
          slug,
          size,
          exercise,
          shedding,
          grooming,
          trainability,
          coat_length,
          life_expectancy_min,
          life_expectancy_max
        )
      `)
      .ilike('content', `%${query}%`);

    if (contentType && contentType !== 'all') {
      contentQueryBuilder = contentQueryBuilder.eq('content_type', contentType);
    }

    // Run all three queries in parallel
    const [nameResult, contentResult, contentTypesResult] = await Promise.all([
      supabase
        .from('breeds')
        .select('id, name, slug, size, exercise, shedding, grooming, trainability, coat_length, life_expectancy_min, life_expectancy_max')
        .or(`name.ilike.%${query}%,slug.ilike.%${query}%`)
        .limit(limit),
      contentQueryBuilder.limit(limit),
      supabase
        .from('breed_content')
        .select('content_type')
        .ilike('content', `%${query}%`)
    ]);

    if (nameResult.error) {
      throw nameResult.error;
    }

    if (contentResult.error) {
      throw contentResult.error;
    }

    // Add match_type for name results
    const nameMatches = (nameResult.data || []).map(breed => ({
      ...breed,
      match_type: 'name',
      excerpt: null,
      content_type: null,
    }));

    // Transform content results with proper typing
    const contentMatches = (contentResult.data || []).map(item => {
      const breedData = item.breeds as unknown as { id: number; [key: string]: unknown };
      return {
        ...breedData,
        match_type: 'content' as const,
        excerpt: item.content.substring(0, 200) + '...',
        content_type: item.content_type,
      };
    });

    // Combine and deduplicate results (prioritize name matches)
    const seenBreedIds = new Set(nameMatches.map(r => r.id));
    const uniqueContentResults = contentMatches.filter(r => !seenBreedIds.has(r.id));
    
    const allResults = [...nameMatches, ...uniqueContentResults];

    const contentTypeCounts = (contentTypesResult.data || []).reduce((acc: Record<string, number>, item) => {
      acc[item.content_type] = (acc[item.content_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const availableContentTypes = Object.entries(contentTypeCounts)
      .map(([content_type, count]) => ({ content_type, count }))
      .sort((a, b) => (b.count as number) - (a.count as number));

    return NextResponse.json({
      results: allResults.slice(0, limit),
      total: allResults.length,
      query,
      content_types: availableContentTypes,
      stats: {
        name_matches: nameMatches.length,
        content_matches: uniqueContentResults.length
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
