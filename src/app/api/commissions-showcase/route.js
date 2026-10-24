import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { DEFAULT_COMMISSIONS_CONFIG } from '@/data/commissionsShowcase';

const REDIS_KEY = 'kozmajewels:commissions_config';

export async function GET() {
  try {
    let config = (await redis.get(REDIS_KEY)) || (await redis.get('aureliafine:commissions_config'));

    if (!config || typeof config !== 'object') {
      await redis.set(REDIS_KEY, DEFAULT_COMMISSIONS_CONFIG);
      config = DEFAULT_COMMISSIONS_CONFIG;
    } else {
      config = {
        ...DEFAULT_COMMISSIONS_CONFIG,
        ...config,
        items: Array.isArray(config.items) && config.items.length > 0 ? config.items : DEFAULT_COMMISSIONS_CONFIG.items
      };
      await redis.set(REDIS_KEY, config);
    }

    return NextResponse.json({ success: true, source: 'upstash-redis', config });
  } catch (error) {
    console.error('Error fetching commissions showcase config from Redis:', error);
    return NextResponse.json({
      success: false,
      source: 'fallback',
      error: error.message,
      config: DEFAULT_COMMISSIONS_CONFIG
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

    const merged = {
      ...DEFAULT_COMMISSIONS_CONFIG,
      ...config,
      items: Array.isArray(config.items) ? config.items : DEFAULT_COMMISSIONS_CONFIG.items
    };

    await redis.set(REDIS_KEY, merged);

    return NextResponse.json({
      success: true,
      message: 'Commissions showcase configuration saved to Upstash Redis',
      config: merged
    });
  } catch (error) {
    console.error('Error saving commissions showcase config to Redis:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
