import { NextResponse } from 'next/server';
import path from 'path';
import { writeFile, mkdir } from 'fs/promises';
import { redis } from '@/lib/redis';

export async function POST(request) {
  try {
    const formData = await request.formData();
    
    // Support both 'file' (single) and 'files' (multiple)
    const files = formData.getAll('file').concat(formData.getAll('files'));
    
    if (!files || files.length === 0 || !files[0]?.name) {
      return NextResponse.json(
        { success: false, error: 'No files uploaded' },
        { status: 400 }
      );
    }

    const results = [];

    for (const file of files) {
      if (typeof file === 'string' || !file.name) continue;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const mimeType = file.type || '';
      const isVideo = mimeType.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name);
      const isImage = mimeType.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(file.name);

      const ext = path.extname(file.name) || (isVideo ? '.mp4' : '.webp');
      const safeBase = path
        .basename(file.name, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 35);
      
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}-${safeBase}${ext.toLowerCase()}`;
      
      // 1. Attempt writing to public/uploads (works on Localhost / VPS / Docker)
      try {
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        await mkdir(uploadDir, { recursive: true });
        const filePath = path.join(uploadDir, fileName);
        await writeFile(filePath, buffer);
      } catch (fsErr) {
        // Expected on Vercel / AWS Lambda serverless (EROFS: read-only file system)
        console.warn('Filesystem is read-only (Serverless/Vercel):', fsErr.message);
      }

      // 2. Persist in Upstash Redis media store for cloud/serverless permanence
      let savedToRedis = false;
      try {
        const redisKey = `KOZMAJEWELS:media:${fileName}`;
        const base64Data = buffer.toString('base64');
        await redis.set(redisKey, {
          name: file.name,
          mimeType: mimeType || (isVideo ? 'video/mp4' : 'image/webp'),
          data: base64Data,
          size: file.size,
          createdAt: Date.now()
        });
        savedToRedis = true;
      } catch (redisErr) {
        console.warn('Notice: Upstash Redis media storage:', redisErr.message);
      }

      // Consistent media URL
      let publicUrl = `/api/media/${fileName}`;

      // If both filesystem write and Redis failed, fallback to Data URL so upload never fails
      if (!savedToRedis) {
        try {
          const testPath = path.join(process.cwd(), 'public', 'uploads', fileName);
          // If we couldn't save to Redis and couldn't write to disk, use inline data URL
          const base64Data = buffer.toString('base64');
          publicUrl = `data:${mimeType || 'image/webp'};base64,${base64Data}`;
        } catch (_) {
          const base64Data = buffer.toString('base64');
          publicUrl = `data:${mimeType || 'image/webp'};base64,${base64Data}`;
        }
      }

      results.push({
        url: publicUrl,
        name: file.name,
        size: file.size,
        type: isVideo ? 'video' : 'image',
        mimeType
      });
    }

    if (results.length === 1) {
      return NextResponse.json({
        success: true,
        ...results[0],
        files: results
      });
    }

    return NextResponse.json({
      success: true,
      files: results,
      url: results[0]?.url,
      type: results[0]?.type
    });
  } catch (error) {
    console.error('API /api/upload error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'File upload failed' },
      { status: 500 }
    );
  }
}
