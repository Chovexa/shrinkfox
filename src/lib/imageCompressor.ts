import { CompressionSettings, ImageDimensions } from "@/types";

export interface CompressionResult {
  blob: Blob;
  dimensions: ImageDimensions;
  originalDimensions: ImageDimensions;
  size: number;
}

/**
 * Load an image File into an HTMLImageElement
 */
export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image file."));
    };
    img.src = url;
  });
}

/**
 * Convert HTMLCanvasElement to Blob safely with fallback
 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // Format quality: 0.01 to 1.0
    const normalizedQuality = Math.max(0.05, Math.min(1.0, quality / 100));
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          // Fallback to dataURL conversion if toBlob fails
          try {
            const dataUrl = canvas.toDataURL(format, normalizedQuality);
            const byteString = atob(dataUrl.split(",")[1]);
            const mimeString = dataUrl.split(",")[0].split(":")[1].split(";")[0];
            const ab = new ArrayBuffer(byteString.length);
            const ia = new Uint8Array(ab);
            for (let i = 0; i < byteString.length; i++) {
              ia[i] = byteString.charCodeAt(i);
            }
            resolve(new Blob([ab], { type: mimeString }));
          } catch (err) {
            reject(new Error("Canvas to Blob conversion failed."));
          }
        }
      },
      format,
      normalizedQuality
    );
  });
}

/**
 * Resolve target MIME type based on settings and original file
 */
export function resolveMimeType(originalType: string, outputFormat: string): string {
  if (outputFormat && outputFormat !== "original") {
    return outputFormat;
  }
  if (originalType === "image/png" || originalType === "image/webp" || originalType === "image/jpeg") {
    return originalType;
  }
  return "image/jpeg";
}

/**
 * Core Canvas-based image compression engine
 */
export async function compressImage(
  file: File,
  settings: CompressionSettings,
  onProgress?: (progress: number) => void
): Promise<CompressionResult> {
  onProgress?.(10);
  const img = await loadImageFromFile(file);
  onProgress?.(30);

  const originalDimensions: ImageDimensions = {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
  };

  const scale = Math.max(0.02, Math.min(1.0, settings.scale || 1.0));
  const targetWidth = Math.max(1, Math.round(originalDimensions.width * scale));
  const targetHeight = Math.max(1, Math.round(originalDimensions.height * scale));

  const targetDimensions: ImageDimensions = {
    width: targetWidth,
    height: targetHeight,
  };

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d", { alpha: true });

  if (!ctx) {
    throw new Error("Unable to create 2D canvas context");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  let mimeType = resolveMimeType(file.type, settings.outputFormat);

  // If output is JPEG, fill white background to prevent black alpha channels
  if (mimeType === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  onProgress?.(70);

  const blob = await canvasToBlob(canvas, mimeType, settings.quality);
  onProgress?.(100);

  return {
    blob,
    dimensions: targetDimensions,
    originalDimensions,
    size: blob.size,
  };
}
