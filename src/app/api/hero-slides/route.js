import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import { INITIAL_HERO_SLIDES } from '@/data/heroSlides';

const REDIS_KEY = 'KOZMAJEWELS:hero_slides';

export async function GET() {
  try {
    let slides = await redis.get(REDIS_KEY);

    if (!slides || !Array.isArray(slides) || slides.length === 0) {
      // Seed Redis with initial curated hero slides
      await redis.set(REDIS_KEY, INITIAL_HERO_SLIDES);
      slides = INITIAL_HERO_SLIDES;
    }

    return NextResponse.json({
      success: true,
      source: 'upstash-redis',
      count: slides.length,
      slides
    });
  } catch (error) {
    console.error('Error fetching hero slides from Upstash Redis:', error);
    return NextResponse.json({
      success: false,
      source: 'fallback',
      error: error.message,
      slides: INITIAL_HERO_SLIDES
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { slides } = body;

    if (!Array.isArray(slides)) {
      return NextResponse.json(
        { success: false, error: 'Expected an array of slides' },
        { status: 400 }
      );
    }

    await redis.set(REDIS_KEY, slides);

    return NextResponse.json({
      success: true,
      message: 'Successfully persisted hero slides & slider ads to Upstash Redis database',
      count: slides.length
    });
  } catch (error) {
    console.error('Error saving hero slides to Upstash Redis:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

