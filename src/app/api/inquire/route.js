import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

const INQUIRIES_KEY = 'KOZMAJEWELS:inquiries';

export async function GET() {
  try {
    const rawList = await redis.lrange(INQUIRIES_KEY, 0, 99);
    const inquiries = (rawList || []).map((item) => {
      try {
        return typeof item === 'string' ? JSON.parse(item) : item;
      } catch {
        return item;
      }
    });

    return NextResponse.json({
      success: true,
      inquiries,
      count: inquiries.length
    });
  } catch (error) {
    console.error('Error fetching inquiries from Upstash Redis:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      inquiries: []
    });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();

    // Validate essential fields
    if (!data.name || !data.email) {
      return NextResponse.json(
        { error: 'Name and email are required.' },
        { status: 400 }
      );
    }

    const referenceId = `AUR-${Date.now().toString().slice(-6)}`;
    const inquiryRecord = {
      ...data,
      referenceId,
      createdAt: new Date().toISOString()
    };

    // Save inquiry to Upstash Redis database list
    try {
      await redis.lpush(INQUIRIES_KEY, JSON.stringify(inquiryRecord));
    } catch (dbErr) {
      console.warn('Could not persist inquiry to Upstash Redis:', dbErr);
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you for your inquiry. A KOZMAJEWELS specialist will contact you shortly.',
      referenceId
    });
  } catch (error) {
    console.error('Inquiry error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process inquiry. Please try again.' },
      { status: 500 }
    );
  }
}

