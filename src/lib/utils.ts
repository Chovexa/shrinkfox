import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { sanitizeFilename } from "./securityConfig";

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
  if (!bytes || isNaN(bytes) || !Number.isFinite(bytes) || bytes < 0) return "0 B";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const safeIndex = Math.max(0, Math.min(i, sizes.length - 1));

  return `${parseFloat((bytes / Math.pow(k, safeIndex)).toFixed(dm))} ${sizes[safeIndex]}`;
}

/**
 * Calculate percentage reduction
 */
export function calculateSavings(originalSize: number, compressedSize: number): number {
  if (!originalSize || originalSize <= 0 || !Number.isFinite(originalSize)) return 0;
  if (!compressedSize || !Number.isFinite(compressedSize) || compressedSize <= 0) return 0;
  if (compressedSize >= originalSize) return 0;

  const diff = originalSize - compressedSize;
  return Math.max(0, Math.min(99, Math.round((diff / originalSize) * 100)));
}

/**
 * Generate unique ID for queue items
 */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Download a single Blob directly in the browser with safe URL cleanup
 */
export function downloadBlob(blob: Blob, filename: string): void {
  if (!(blob instanceof Blob) || blob.size === 0) {
    console.error("Invalid blob provided for download");
    return;
  }

  const safeName = sanitizeFilename(filename);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = safeName;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();

  // Cleanup DOM element and object URL safely
  setTimeout(() => {
    try {
      if (document.body.contains(anchor)) {
        document.body.removeChild(anchor);
      }
      URL.revokeObjectURL(url);
    } catch {
      // Ignored
    }
  }, 1000);
}

/**
 * Get clean file extension or format name
 */
export function getCleanExtension(filename: string): string {
  if (!filename || typeof filename !== "string") return "";
  const parts = filename.split(".");
  if (parts.length > 1) {
    return parts.pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "";
  }
  return "";
}

/**
 * Format target file name when converting format, strictly sanitized
 */
export function formatOutputFilename(
  originalName: string,
  targetFormat: string,
  prefix: string = "shrinkfox_"
): string {
  let ext = "jpg";
  if (targetFormat === "image/png") ext = "png";
  else if (targetFormat === "image/webp") ext = "webp";
  else if (targetFormat === "image/jpeg") ext = "jpg";
  else if (targetFormat === "application/pdf") ext = "pdf";
  else {
    const rawExt = getCleanExtension(originalName);
    if (rawExt) ext = rawExt;
  }

  const sanitized = sanitizeFilename(originalName, ext);
  const lastDot = sanitized.lastIndexOf(".");
  const baseName = lastDot !== -1 ? sanitized.substring(0, lastDot) : sanitized;

  return sanitizeFilename(`${prefix}${baseName}.${ext}`, ext);
}

