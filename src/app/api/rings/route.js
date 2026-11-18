import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { isDemoShapeRing } from '@/data/shapeRings';

const REDIS_KEY = 'KOZMAJEWELS:shape_rings';

export async function GET() {
  try {
    let rings = await redis.get(REDIS_KEY);

    if (!rings || !Array.isArray(rings)) {
      rings = [];
    } else {
      // Purge any factory demo rings from Redis so ONLY admin-uploaded rings remain
      const cleaned = rings.filter((r) => !isDemoShapeRing(r));
      if (cleaned.length !== rings.length) {
        rings = cleaned;
        await redis.set(REDIS_KEY, rings);
      }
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
      rings: []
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

    const cleaned = rings.filter((r) => !isDemoShapeRing(r));
    await redis.set(REDIS_KEY, cleaned);

    return NextResponse.json({
      success: true,
      message: 'Successfully persisted rings to Upstash Redis database',
      count: cleaned.length
    });
  } catch (error) {
    console.error('Error saving rings to Upstash Redis:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
