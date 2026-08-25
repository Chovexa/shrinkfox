import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind classes cleanly
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format raw byte size into human readable string (e.g., 48.2 KB, 1.45 MB)
 */
export function formatBytes(bytes: number, decimals: number = 1): string {
  if (bytes === 0) return "0 B";
  if (!bytes || isNaN(bytes)) return "0 B";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const safeIndex = Math.min(i, sizes.length - 1);

  return `${parseFloat((bytes / Math.pow(k, safeIndex)).toFixed(dm))} ${sizes[safeIndex]}`;
}

/**
 * Calculate percentage reduction
 */
export function calculateSavings(originalSize: number, compressedSize: number): number {
  if (!originalSize || originalSize <= 0) return 0;
  if (!compressedSize) return 0;
  if (compressedSize >= originalSize) return 0;

  const diff = originalSize - compressedSize;
  return Math.round((diff / originalSize) * 100);
}

/**
 * Generate unique ID for queue items
 */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Download a single Blob directly in the browser
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Get clean file extension or format name
 */
export function getCleanExtension(filename: string): string {
  const parts = filename.split(".");
  if (parts.length > 1) {
    return parts.pop()?.toLowerCase() || "";
  }
  return "";
}

/**
 * Format target file name when converting format
 */
export function formatOutputFilename(
  originalName: string,
  targetFormat: string,
  prefix: string = "shrinkfox_"
): string {
  const lastDot = originalName.lastIndexOf(".");
  const baseName = lastDot !== -1 ? originalName.substring(0, lastDot) : originalName;

  let ext = "jpg";
  if (targetFormat === "image/png") ext = "png";
  else if (targetFormat === "image/webp") ext = "webp";
  else if (targetFormat === "image/jpeg") ext = "jpg";
  else if (targetFormat === "application/pdf") ext = "pdf";
  else if (lastDot !== -1) {
    ext = originalName.substring(lastDot + 1);
  }

  return `${prefix}${baseName}.${ext}`;
}
