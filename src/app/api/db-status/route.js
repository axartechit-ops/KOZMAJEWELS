import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function GET() {
  const start = Date.now();
  try {
    const pong = await redis.ping();
    const latency = Date.now() - start;
    const rings = await redis.get('KOZMAJEWELS:shape_rings');
    const inquiriesCount = await redis.llen('KOZMAJEWELS:inquiries');

    return NextResponse.json({
      connected: true,
      provider: 'Upstash Redis',
      endpoint: 'valid-mouse-8559.upstash.io',
      status: pong,
      latencyMs: latency,
      ringsCount: Array.isArray(rings) ? rings.length : 0,
      inquiriesCount: inquiriesCount || 0,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      connected: false,
      error: error.message,
      provider: 'Upstash Redis',
      endpoint: 'valid-mouse-8559.upstash.io'
    }, { status: 500 });
  }
}

