import JSZip from "jszip";
import { FileItem } from "@/types";
import { downloadBlob, formatOutputFilename } from "./utils";
import { sanitizeFilename, SECURITY_LIMITS } from "./securityConfig";

export interface ZipProgressCallback {
  (percent: number, currentFileName?: string): void;
}

/**
 * Packages all compressed files into a single ZIP archive and triggers download.
 * Hardened against:
 * - Path traversal / Zip Slip (`../../evil.exe`)
 * - Duplicate name collisions inside the archive
 * - Malformed or 0-byte Blob inclusions
 * - Unsanitized archive filenames
 */
export async function downloadAllAsZip(
  items: FileItem[],
  zipFilename: string = `shrinkfox_compressed_${Date.now()}.zip`,
  onProgress?: ZipProgressCallback
): Promise<void> {
  const completedItems = items.filter(
    (item) =>
      item.status === "completed" &&
      item.compressedBlob instanceof Blob &&
      item.compressedBlob.size > 0
  );

  if (completedItems.length === 0) {
    throw new Error("No valid compressed files ready for ZIP packaging.");
  }

  // Cap archive item count to configured batch limit
  const safeItems = completedItems.slice(0, SECURITY_LIMITS.MAX_BATCH_FILES);

  const zip = new JSZip();
  const folder = zip.folder("shrinkfox_compressed") || zip;

  const usedNames = new Set<string>();

  for (let i = 0; i < safeItems.length; i++) {
    const item = safeItems[i];
    const mimeType = item.compressedBlob?.type || item.file.type;
    const baseFormattedName = formatOutputFilename(item.name, mimeType);

    // Sanitize and ensure no path separators remain
    let cleanName = sanitizeFilename(baseFormattedName);

    // Deduplicate names to prevent file collisions within the ZIP
    if (usedNames.has(cleanName)) {
      const lastDot = cleanName.lastIndexOf(".");
      const nameWithoutExt = lastDot !== -1 ? cleanName.substring(0, lastDot) : cleanName;
      const ext = lastDot !== -1 ? cleanName.substring(lastDot) : "";

      let counter = 1;
      while (usedNames.has(`${nameWithoutExt} (${counter})${ext}`)) {
        counter++;
      }
      cleanName = `${nameWithoutExt} (${counter})${ext}`;
    }

    usedNames.add(cleanName);

    if (item.compressedBlob) {
      folder.file(cleanName, item.compressedBlob, {
        binary: true,
        createFolders: false, // Prevent any directory creation inside archive
      });
    }
  }

  onProgress?.(10, "Compressing archive...");

  try {
    const content = await zip.generateAsync(
      {
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: {
          level: 6,
        },
      },
      (metadata) => {
        if (metadata.percent) {
          onProgress?.(
            Math.round(10 + metadata.percent * 0.9),
            metadata.currentFile || undefined
          );
        }
      }
    );

    onProgress?.(100, "Done");
    const safeZipName = sanitizeFilename(zipFilename, "zip");
    downloadBlob(content, safeZipName);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to package ZIP archive.";
    throw new Error(`ZIP Creation Failed: ${message}`);
  }
}
