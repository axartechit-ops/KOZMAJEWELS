/**
 * Client-side upload & image compression helper for Kozma Jewels.
 * Automatically compresses photos in the browser to <= 150 KB before sending
 * to /api/upload, keeping jewelry photos sharp and fast-loading.
 */

const TARGET_MAX_BYTES = 150 * 1024; // 150 KB

function encodeCanvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export async function compressImageIfNeeded(
  file,
  maxDimension = 1600,
  initialQuality = 0.84,
  targetMaxBytes = TARGET_MAX_BYTES
) {
  // If not a browser or not a file, return as-is
  if (!file || typeof window === 'undefined' || typeof document === 'undefined') {
    return file;
  }

  // Only compress raster images; skip videos, SVGs, or animated GIFs
  const isRasterImage =
    file.type?.startsWith('image/') &&
    file.type !== 'image/svg+xml' &&
    file.type !== 'image/gif';

  if (!isRasterImage) {
    return file;
  }

  // If already within 150 KB target, no need to compress further
  if (file.size && file.size <= targetMaxBytes) {
    return file;
  }

  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();

      img.onload = async () => {
        URL.revokeObjectURL(url);
        try {
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;

          // Initial scale down if larger than maxDimension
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
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return resolve(file);
          }

          // Detect WebP support
          canvas.width = 2;
          canvas.height = 2;
          let targetType = 'image/webp';
          try {
            const testUrl = canvas.toDataURL('image/webp');
            if (!testUrl.startsWith('data:image/webp')) {
              targetType = 'image/jpeg';
            }
          } catch (_) {
            targetType = 'image/jpeg';
          }

          let bestBlob = null;
          let currentWidth = Math.max(1, width);
          let currentHeight = Math.max(1, height);

          // Iteratively tune quality & dimensions until <= 150 KB
          for (let dimPass = 0; dimPass < 5; dimPass++) {
            canvas.width = currentWidth;
            canvas.height = currentHeight;
            ctx.clearRect(0, 0, currentWidth, currentHeight);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, currentWidth, currentHeight);

            const qualitySteps = dimPass === 0
              ? [initialQuality, 0.72, 0.6, 0.48, 0.38]
              : [0.74, 0.6, 0.46, 0.36];

            for (const q of qualitySteps) {
              const blob = await encodeCanvasToBlob(canvas, targetType, q);
              if (!blob) continue;

              if (!bestBlob || blob.size < bestBlob.size) {
                bestBlob = blob;
              }

              if (blob.size <= targetMaxBytes) {
                bestBlob = blob;
                break;
              }
            }

            if (bestBlob && bestBlob.size <= targetMaxBytes) {
              break;
            }

            // Reduce dimensions by ~22% and try again
            currentWidth = Math.max(320, Math.round(currentWidth * 0.78));
            currentHeight = Math.max(320, Math.round(currentHeight * 0.78));
          }

          if (!bestBlob || bestBlob.size >= file.size) {
            return resolve(file);
          }

          const ext = targetType === 'image/webp' ? '.webp' : '.jpg';
          const baseName = file.name.replace(/\.[^/.]+$/, '');
          const newFileName = `${baseName}${ext}`;

          try {
            const compressedFile = new File([bestBlob], newFileName, {
              type: bestBlob.type || targetType,
              lastModified: Date.now()
            });
            resolve(compressedFile);
          } catch (_) {
            bestBlob.name = newFileName;
            bestBlob.lastModified = Date.now();
            resolve(bestBlob);
          }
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
