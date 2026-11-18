/**
 * Client-side upload & image compression helper for Kozma Jewels.
 * Automatically compresses high-resolution photos (DSLR, phone cameras)
 * in the browser before sending to /api/upload.
 *
 * This eliminates HTTP 413 (Payload Too Large) errors on Nginx / Vercel / Cloudflare
 * while keeping jewelry photos razor-sharp.
 */

export async function compressImageIfNeeded(file, maxDimension = 2048, quality = 0.85) {
  // If not a browser or not a file, return as-is
  if (!file || typeof window === 'undefined' || typeof document === 'undefined') {
    return file;
  }

  // Only compress raster images; skip videos, SVGs, or animated GIFs
  const isRasterImage = file.type?.startsWith('image/') && 
    file.type !== 'image/svg+xml' && 
    file.type !== 'image/gif';

  if (!isRasterImage) {
    return file;
  }

  // If already under 700 KB, no need to compress further
  if (file.size && file.size < 700 * 1024) {
    return file;
  }

  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(url);
        try {
          let { width, height } = img;

          // Scale down if larger than max dimension while maintaining aspect ratio
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            return resolve(file);
          }

          // High-quality downsampling
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);

          // Test if canvas supports webp
          let targetType = 'image/webp';
          try {
            const dataUrl = canvas.toDataURL('image/webp');
            if (!dataUrl.startsWith('data:image/webp')) {
              targetType = 'image/jpeg';
            }
          } catch (_) {
            targetType = 'image/jpeg';
          }

          canvas.toBlob(
            (blob) => {
              if (!blob || blob.size >= file.size) {
                // If compression did not reduce size, stick to original
                return resolve(file);
              }

              const ext = targetType === 'image/webp' ? '.webp' : '.jpg';
              const baseName = file.name.replace(/\.[^/.]+$/, '');
              const newFileName = `${baseName}${ext}`;

              try {
                const compressedFile = new File([blob], newFileName, {
                  type: blob.type || targetType,
                  lastModified: Date.now()
                });
                resolve(compressedFile);
              } catch (_) {
                // Fallback for older browsers without File constructor
                blob.name = newFileName;
                blob.lastModified = Date.now();
                resolve(blob);
              }
            },
            targetType,
            quality
          );
        } catch (innerErr) {
          console.warn('Canvas compression error, falling back to original:', innerErr);
          resolve(file);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };

      img.src = url;
    } catch (err) {
      console.warn('Image load error, falling back to original:', err);
      resolve(file);
    }
  });
}

/**
 * Uploads a file (image or video) to /api/upload.
 * Automatically optimizes images before upload to prevent HTTP 413 Payload Too Large.
 */
export async function uploadFileToServer(file) {
  if (!file) {
    throw new Error('No file provided for upload.');
  }

  // Auto-compress large image files client-side before sending
  const fileToUpload = await compressImageIfNeeded(file);

  const formData = new FormData();
  formData.append('file', fileToUpload);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    let errorMessage = `Upload failed with status ${res.status}`;
    try {
      const errData = await res.json();
      if (errData && errData.error) {
        errorMessage = errData.error;
      }
    } catch (_) {
      // JSON parse failed
    }

    if (res.status === 413) {
      errorMessage =
        'File size exceeds the server limit (HTTP 413: Payload Too Large). ' +
        'Please ensure images are under 15MB or video under 30MB.';
    }

    throw new Error(errorMessage);
  }

  return await res.json();
}
