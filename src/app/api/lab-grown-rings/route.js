import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { LAB_GROWN_TRENDY_RINGS } from '@/data/trendyRings';

const REDIS_KEY = 'kozmajewels:lab_grown_rings';

export async function GET() {
  try {
    let rings = await redis.get(REDIS_KEY);

    if (!rings || !Array.isArray(rings) || rings.length === 0) {
      await redis.set(REDIS_KEY, LAB_GROWN_TRENDY_RINGS);
      rings = LAB_GROWN_TRENDY_RINGS;
    }

    return NextResponse.json({ success: true, source: 'upstash-redis', count: rings.length, rings });
  } catch (error) {
    console.error('Error fetching lab grown rings from Redis:', error);
    return NextResponse.json({ success: false, source: 'fallback', error: error.message, rings: LAB_GROWN_TRENDY_RINGS });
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

    return NextResponse.json({ success: true, message: 'Lab Grown rings saved to Upstash Redis', count: rings.length });
  } catch (error) {
    console.error('Error saving lab grown rings to Redis:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
