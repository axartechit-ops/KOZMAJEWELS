import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { DEFAULT_FEATURED_EDIT_CONFIG, isDemoFeaturedEditItem } from '@/data/featuredEditData';

const REDIS_KEY = 'kozmajewels:featured_edit_config';

export async function GET() {
  try {
    let config = (await redis.get(REDIS_KEY)) || (await redis.get('aureliafine:featured_edit_config'));

    if (!config || typeof config !== 'object') {
      config = DEFAULT_FEATURED_EDIT_CONFIG;
    } else {
      const cleanItems = Array.isArray(config.items)
        ? config.items.filter((item) => !isDemoFeaturedEditItem(item))
        : [];
      config = {
        ...DEFAULT_FEATURED_EDIT_CONFIG,
        ...config,
        items: cleanItems
      };
      await redis.set(REDIS_KEY, config);
    }

    return NextResponse.json({ success: true, source: 'upstash-redis', config });
  } catch (error) {
    console.error('Error fetching featured edit config from Redis:', error);
    return NextResponse.json({
      success: false,
      source: 'fallback',
      error: error.message,
      config: DEFAULT_FEATURED_EDIT_CONFIG
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { config } = body;

    if (!config || typeof config !== 'object') {
      return NextResponse.json({ success: false, error: 'Expected config object' }, { status: 400 });
    }

    const cleanItems = Array.isArray(config.items)
      ? config.items.filter((item) => !isDemoFeaturedEditItem(item))
      : [];

    const merged = {
      ...DEFAULT_FEATURED_EDIT_CONFIG,
      ...config,
      items: cleanItems
    };

    await redis.set(REDIS_KEY, merged);

    return NextResponse.json({
      success: true,
      message: 'Pieces to Keep Close configuration saved to Upstash Redis',
      config: merged
    });
  } catch (error) {
    console.error('Error saving featured edit config to Redis:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
