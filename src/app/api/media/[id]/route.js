import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';
import path from 'path';
import { readFile } from 'fs/promises';

export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    const rawId = resolvedParams?.id;

    if (!rawId) {
      return new NextResponse('Media ID missing', { status: 400 });
    }

    const id = decodeURIComponent(rawId);

    // 1. Try reading from local public/uploads directory first (for local dev / VPS)
    try {
      const localPath = path.join(process.cwd(), 'public', 'uploads', id);
      const fileBuffer = await readFile(localPath);
      const ext = path.extname(id).toLowerCase();
      const mimeTypes = {
        '.webp': 'image/webp',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml',
        '.avif': 'image/avif',
        '.mp4': 'video/mp4',
        '.webm': 'video/webm'
      };
      const contentType = mimeTypes[ext] || 'application/octet-stream';

      return new Response(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Content-Length': fileBuffer.length.toString(),
          'Cache-Control': 'public, max-age=31536000, immutable'
        }
      });
    } catch (_) {
      // Not on local disk (or running in Vercel serverless where files are in Upstash Redis)
    }

    // 2. Fetch from Upstash Redis media store (try clean ID then raw ID)
    let redisKey = `KOZMAJEWELS:media:${id}`;
    let media = await redis.get(redisKey);

    if (!media && rawId !== id) {
      redisKey = `KOZMAJEWELS:media:${rawId}`;
      media = await redis.get(redisKey);
    }

    if (!media || !media.data) {
      return new NextResponse('Media not found', { status: 404 });
    }

    const buffer = Buffer.from(media.data, 'base64');
    const mimeType = media.mimeType || 'image/webp';

    return new Response(buffer, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Length': buffer.length.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    });
  } catch (error) {
    console.error('API /api/media error:', error);
    return new NextResponse('Error loading media', { status: 500 });
  }
}
