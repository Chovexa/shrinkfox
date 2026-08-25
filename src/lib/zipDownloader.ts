import JSZip from "jszip";
import { FileItem } from "@/types";
import { downloadBlob, formatOutputFilename } from "./utils";

export interface ZipProgressCallback {
  (percent: number, currentFileName?: string): void;
}

/**
 * Packages all compressed files into a single ZIP archive and triggers download
 */
export async function downloadAllAsZip(
  items: FileItem[],
  zipFilename: string = `shrinkfox_compressed_${Date.now()}.zip`,
  onProgress?: ZipProgressCallback
): Promise<void> {
  const completedItems = items.filter(
    (item) => item.status === "completed" && item.compressedBlob
  );

  if (completedItems.length === 0) {
    throw new Error("No compressed files ready for download.");
  }

  const zip = new JSZip();
  const folder = zip.folder("shrinkfox_compressed") || zip;

  for (let i = 0; i < completedItems.length; i++) {
    const item = completedItems[i];
    const mimeType = item.compressedBlob?.type || item.file.type;
    const cleanName = formatOutputFilename(item.name, mimeType);

    if (item.compressedBlob) {
      folder.file(cleanName, item.compressedBlob);
    }
  }

  onProgress?.(10, "Compressing archive...");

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
        onProgress?.(Math.round(10 + metadata.percent * 0.9), metadata.currentFile || undefined);
      }
    }
  );

  onProgress?.(100, "Done");
  downloadBlob(content, zipFilename);
}
