import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { MOISSANITE_TRENDY_RINGS } from '@/data/trendyRings';

const REDIS_KEY = 'kozmajewels:moissanite_rings';

export async function GET() {
  try {
    let rings = (await redis.get(REDIS_KEY)) || (await redis.get('aureliafine:moissanite_rings'));

    if (!rings || !Array.isArray(rings) || rings.length === 0) {
      await redis.set(REDIS_KEY, MOISSANITE_TRENDY_RINGS);
      rings = MOISSANITE_TRENDY_RINGS;
    } else {
      await redis.set(REDIS_KEY, rings);
    }

    return NextResponse.json({ success: true, source: 'upstash-redis', count: rings.length, rings });
  } catch (error) {
    console.error('Error fetching moissanite rings from Redis:', error);
    return NextResponse.json({ success: false, source: 'fallback', error: error.message, rings: MOISSANITE_TRENDY_RINGS });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { rings } = body;

    if (!Array.isArray(rings)) {
      return NextResponse.json({ success: false, error: 'Expected an array of rings' }, { status: 400 });
    }

    await redis.set(REDIS_KEY, rings);

    return NextResponse.json({ success: true, message: 'Moissanite rings saved to Upstash Redis', count: rings.length });
  } catch (error) {
    console.error('Error saving moissanite rings to Redis:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
