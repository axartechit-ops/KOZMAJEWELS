import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { INITIAL_SHAPE_RINGS } from '@/data/shapeRings';

const REDIS_KEY = 'KOZMAJEWELS:shape_rings';

export async function GET() {
  try {
    let rings = await redis.get(REDIS_KEY);

    if (!rings || !Array.isArray(rings) || rings.length === 0) {
      // Seed Redis with initial curated rings catalog
      await redis.set(REDIS_KEY, INITIAL_SHAPE_RINGS);
      rings = INITIAL_SHAPE_RINGS;
    }

    return NextResponse.json({
      success: true,
      source: 'upstash-redis',
      count: rings.length,
      rings
    });
  } catch (error) {
    console.error('Error fetching rings from Upstash Redis:', error);
    return NextResponse.json({
      success: false,
      source: 'fallback',
      error: error.message,
      rings: INITIAL_SHAPE_RINGS
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { rings } = body;

    if (!Array.isArray(rings)) {
      return NextResponse.json(
        { success: false, error: 'Expected an array of rings' },
        { status: 400 }
      );
    }

    await redis.set(REDIS_KEY, rings);

    return NextResponse.json({
      success: true,
      message: 'Successfully persisted rings to Upstash Redis database',
      count: rings.length
    });
  } catch (error) {
    console.error('Error saving rings to Upstash Redis:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

