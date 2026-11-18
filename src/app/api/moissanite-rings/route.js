import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { isDemoTrendyRing } from '@/data/trendyRings';

const REDIS_KEY = 'kozmajewels:moissanite_rings';

export async function GET() {
  try {
    let rings = (await redis.get(REDIS_KEY)) || (await redis.get('aureliafine:moissanite_rings'));

    if (!rings || !Array.isArray(rings)) {
      rings = [];
    } else {
      // Purge factory demo rings
      const cleaned = rings.filter((r) => !isDemoTrendyRing(r));
      if (cleaned.length !== rings.length) {
        rings = cleaned;
        await redis.set(REDIS_KEY, rings);
      }
    }

    return NextResponse.json({ success: true, source: 'upstash-redis', count: rings.length, rings });
  } catch (error) {
    console.error('Error fetching moissanite rings from Redis:', error);
    return NextResponse.json({ success: false, source: 'fallback', error: error.message, rings: [] });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { rings } = body;

    if (!Array.isArray(rings)) {
      return NextResponse.json({ success: false, error: 'Expected an array of rings' }, { status: 400 });
    }

    const cleaned = rings.filter((r) => !isDemoTrendyRing(r));
    await redis.set(REDIS_KEY, cleaned);

    return NextResponse.json({ success: true, message: 'Moissanite rings saved to Upstash Redis', count: cleaned.length });
  } catch (error) {
    console.error('Error saving moissanite rings to Redis:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
