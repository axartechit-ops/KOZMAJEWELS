import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { DEFAULT_CONTACT_INFO } from '@/data/contactInfo';

const REDIS_KEY = 'kozmajewels:contact_info';

export async function GET() {
  try {
    let contactInfo = (await redis.get(REDIS_KEY)) || (await redis.get('aureliafine:contact_info'));

    if (!contactInfo || typeof contactInfo !== 'object') {
      await redis.set(REDIS_KEY, DEFAULT_CONTACT_INFO);
      contactInfo = DEFAULT_CONTACT_INFO;
    } else {
      contactInfo = { ...DEFAULT_CONTACT_INFO, ...contactInfo };
      await redis.set(REDIS_KEY, contactInfo);
    }

    return NextResponse.json({ success: true, source: 'upstash-redis', contactInfo });
  } catch (error) {
    console.error('Error fetching contact info from Redis:', error);
    return NextResponse.json({ success: false, source: 'fallback', error: error.message, contactInfo: DEFAULT_CONTACT_INFO });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { contactInfo } = body;

    if (!contactInfo || typeof contactInfo !== 'object') {
      return NextResponse.json({ success: false, error: 'Expected contactInfo object' }, { status: 400 });
    }

    const merged = { ...DEFAULT_CONTACT_INFO, ...contactInfo };
    await redis.set(REDIS_KEY, merged);

    return NextResponse.json({ success: true, message: 'Contact info saved to Upstash Redis', contactInfo: merged });
  } catch (error) {
    console.error('Error saving contact info to Redis:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
