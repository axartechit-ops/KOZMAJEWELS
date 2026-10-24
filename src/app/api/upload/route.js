import { NextResponse } from 'next/server';
import path from 'path';
import { writeFile, mkdir } from 'fs/promises';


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

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    const results = [];

    for (const file of files) {
      if (typeof file === 'string' || !file.name) continue;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const mimeType = file.type || '';
      const isVideo = mimeType.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name);
      const isImage = mimeType.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif|gif|svg)$/i.test(file.name);

      const ext = path.extname(file.name) || (isVideo ? '.mp4' : '.jpg');
      const safeBase = path
        .basename(file.name, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 35);
      
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}-${safeBase}${ext.toLowerCase()}`;
      const filePath = path.join(uploadDir, fileName);

      await writeFile(filePath, buffer);

      const publicUrl = `/uploads/${fileName}`;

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
