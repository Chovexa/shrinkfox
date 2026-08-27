import { CompressionSettings, ImageDimensions } from "@/types";
import { validateImageDimensions, SECURITY_LIMITS } from "./securityConfig";

export interface CompressionResult {
  blob: Blob;
  dimensions: ImageDimensions;
  originalDimensions: ImageDimensions;
  size: number;
}

/**
 * Load an image File into an HTMLImageElement with dimension validation
 */
export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (!file || file.size === 0) {
      return reject(new Error("Cannot load empty image file."));
    }

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);

      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;

      const dimCheck = validateImageDimensions(width, height);
      if (!dimCheck.isValid) {
        return reject(new Error(dimCheck.error || "Image dimensions exceed safety limits."));
      }

      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to decode image file. File may be corrupted or unsupported."));
    };

    img.src = url;
  });
}

/**
 * Convert HTMLCanvasElement to Blob safely with robust fallback
 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    // Format quality: 0.05 to 0.98
    const clampedQuality = Math.max(
      SECURITY_LIMITS.MIN_IMAGE_QUALITY,
      Math.min(SECURITY_LIMITS.MAX_IMAGE_QUALITY, quality || 80)
    );
    const normalizedQuality = clampedQuality / 100;

    try {
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 0) {
            resolve(blob);
          } else {
            // Fallback to dataURL conversion if toBlob produces null
            try {
              const dataUrl = canvas.toDataURL(format, normalizedQuality);
              const commaIndex = dataUrl.indexOf(",");
              if (commaIndex === -1) {
                return reject(new Error("Canvas data URL conversion failed."));
              }
              const base64Data = dataUrl.substring(commaIndex + 1);
              const byteString = atob(base64Data);
              const mimeString = dataUrl.substring(5, commaIndex).split(";")[0];
              const ab = new Uint8Array(byteString.length);
              for (let i = 0; i < byteString.length; i++) {
                ab[i] = byteString.charCodeAt(i);
              }
              resolve(new Blob([ab.buffer], { type: mimeString }));
            } catch (err) {
              reject(new Error("Canvas to Blob fallback conversion failed."));
            }
          }
        },
        format,
        normalizedQuality
      );
    } catch (err) {
      reject(new Error("Failed to export image from canvas."));
    }
  });
}

/**
 * Resolve target MIME type based on settings and original file
 */
export function resolveMimeType(originalType: string, outputFormat: string): string {
  if (outputFormat && outputFormat !== "original") {
    if (
      outputFormat === "image/png" ||
      outputFormat === "image/webp" ||
      outputFormat === "image/jpeg"
    ) {
      return outputFormat;
    }
  }
  if (
    originalType === "image/png" ||
    originalType === "image/webp" ||
    originalType === "image/jpeg"
  ) {
    return originalType;
  }
  return "image/jpeg";
}

/**
 * Core Canvas-based image compression engine with resource hardening
 */
export async function compressImage(
  file: File,
  settings: CompressionSettings,
  onProgress?: (progress: number) => void
): Promise<CompressionResult> {
  onProgress?.(10);
  const img = await loadImageFromFile(file);
  onProgress?.(30);

  const rawWidth = img.naturalWidth || img.width;
  const rawHeight = img.naturalHeight || img.height;

  const originalDimensions: ImageDimensions = {
    width: rawWidth,
    height: rawHeight,
  };

  const scale = Math.max(
    SECURITY_LIMITS.MIN_IMAGE_SCALE,
    Math.min(1.0, settings.scale || 1.0)
  );

  const targetWidth = Math.min(
    SECURITY_LIMITS.MAX_IMAGE_WIDTH,
    Math.max(1, Math.round(originalDimensions.width * scale))
  );
  const targetHeight = Math.min(
    SECURITY_LIMITS.MAX_IMAGE_HEIGHT,
    Math.max(1, Math.round(originalDimensions.height * scale))
  );

  const targetDimensions: ImageDimensions = {
    width: targetWidth,
    height: targetHeight,
  };

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d", { alpha: true });

  if (!ctx) {
    // Release canvas allocation
    canvas.width = 0;
    canvas.height = 0;
    throw new Error("Unable to create 2D canvas rendering context.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const mimeType = resolveMimeType(file.type, settings.outputFormat);

  // If output is JPEG, fill white background to prevent dark transparent alpha artifacts
  if (mimeType === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  onProgress?.(70);

  try {
    const blob = await canvasToBlob(canvas, mimeType, settings.quality);
    onProgress?.(100);

    return {
      blob,
      dimensions: targetDimensions,
      originalDimensions,
      size: blob.size,
    };
  } finally {
    // Free canvas memory explicitly
    canvas.width = 0;
    canvas.height = 0;
  }
}
