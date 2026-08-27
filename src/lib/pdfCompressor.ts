import { PDFDocument } from "pdf-lib";
import { CompressionSettings } from "@/types";
import { SECURITY_LIMITS } from "./securityConfig";

export interface PDFCompressionResult {
  blob: Blob;
  size: number;
  pageCount: number;
}

/**
 * Client-Side Hardened PDF Compressor
 * Method 1: Structural object stream compression with pdf-lib
 * Method 2: High-efficiency page canvas rasterization for scanned/heavy PDFs
 */
export async function compressPdf(
  file: File,
  settings: CompressionSettings,
  onProgress?: (progress: number) => void
): Promise<PDFCompressionResult> {
  if (!file || file.size === 0) {
    throw new Error("Cannot process empty PDF file.");
  }

  if (file.size > SECURITY_LIMITS.MAX_PDF_FILE_SIZE_BYTES) {
    throw new Error(
      `PDF file exceeds the maximum ${SECURITY_LIMITS.MAX_PDF_FILE_SIZE_BYTES / (1024 * 1024)}MB size limit.`
    );
  }

  onProgress?.(10);
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(25);

  let pdfDoc: PDFDocument;
  let pageCount: number;

  try {
    // Load document without blindly ignoring encryption
    pdfDoc = await PDFDocument.load(arrayBuffer);
    pageCount = pdfDoc.getPageCount();
  } catch (loadErr: unknown) {
    const errMessage =
      loadErr instanceof Error ? loadErr.message : String(loadErr);

    if (
      errMessage.toLowerCase().includes("encrypt") ||
      errMessage.toLowerCase().includes("password")
    ) {
      throw new Error(
        "Encrypted or password-protected PDFs are not supported for client-side compression."
      );
    }
    throw new Error(
      `Failed to parse PDF document: ${errMessage.includes("Invalid PDF structure") ? "Corrupted or invalid PDF structure." : "Document cannot be opened."}`
    );
  }

  // Enforce page count limit
  if (pageCount > SECURITY_LIMITS.MAX_PDF_PAGES) {
    throw new Error(
      `PDF has ${pageCount} pages, exceeding the maximum allowed limit of ${SECURITY_LIMITS.MAX_PDF_PAGES} pages.`
    );
  }

  onProgress?.(45);

  // Method 1: Structural object stream compression
  let primaryBlob: Blob;
  try {
    const compressedPdfBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });
    primaryBlob = new Blob([compressedPdfBytes.buffer as ArrayBuffer], {
      type: "application/pdf",
    });
  } catch (saveErr) {
    throw new Error("Failed to optimize PDF object streams.");
  }

  onProgress?.(70);

  // If target size mode is requested and structural compression exceeds target,
  // we perform bounded Canvas page rasterization
  const targetBytes = settings.targetSizeKB ? settings.targetSizeKB * 1024 : 0;

  if (
    settings.mode === "target-size" &&
    targetBytes > 0 &&
    primaryBlob.size > targetBytes
  ) {
    try {
      const rasterizedResult = await rasterizeAndRebuildPdf(
        arrayBuffer,
        settings,
        pageCount,
        onProgress
      );
      if (rasterizedResult && rasterizedResult.size < primaryBlob.size) {
        onProgress?.(100);
        return rasterizedResult;
      }
    } catch (rasterErr) {
      console.warn("Rasterization optimization skipped:", rasterErr);
      // Fallback to structural result if rasterization couldn't achieve smaller size
    }
  }

  onProgress?.(100);
  return {
    blob: primaryBlob,
    size: primaryBlob.size,
    pageCount,
  };
}

/**
 * Advanced Rasterization & Rebuild for scanned PDFs with self-hosted PDF.js worker
 */
async function rasterizeAndRebuildPdf(
  pdfBuffer: ArrayBuffer,
  settings: CompressionSettings,
  pageCount: number,
  onProgress?: (progress: number) => void
): Promise<PDFCompressionResult | null> {
  if (pageCount > SECURITY_LIMITS.MAX_PDF_PAGES) {
    return null;
  }

  try {
    // Dynamically import pdfjs-dist on client side
    const pdfjsLib = await import("pdfjs-dist");

    // Configure self-hosted local worker (no external unpkg CDN dependency)
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    }

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(pdfBuffer),
      useWorkerFetch: false,
      isEvalSupported: false,
      stopAtErrors: true,
    });

    const pdf = await loadingTask.promise;
    const totalPages = Math.min(pdf.numPages, SECURITY_LIMITS.MAX_PDF_PAGES);

    const newPdfDoc = await PDFDocument.create();
    const quality =
      settings.mode === "target-size"
        ? Math.max(
            0.2,
            Math.min(
              0.8,
              (settings.targetSizeKB * 1024) / (totalPages * 80000)
            )
          )
        : Math.max(0.15, Math.min(0.9, (settings.quality || 70) / 100));

    const scale = settings.scale ? Math.max(0.3, Math.min(1.2, settings.scale * 1.1)) : 0.8;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.(Math.round(45 + (pageNum / totalPages) * 45));

      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });

      // Enforce safe page dimensions
      const clampedWidth = Math.min(SECURITY_LIMITS.MAX_IMAGE_WIDTH, Math.max(1, Math.round(viewport.width)));
      const clampedHeight = Math.min(SECURITY_LIMITS.MAX_IMAGE_HEIGHT, Math.max(1, Math.round(viewport.height)));

      const canvas = document.createElement("canvas");
      canvas.width = clampedWidth;
      canvas.height = clampedHeight;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, clampedWidth, clampedHeight);

        await page.render({
          canvasContext: ctx,
          viewport: viewport,
        }).promise;

        // Convert canvas directly to Blob without using fetch()
        const pageBlob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((b) => resolve(b), "image/jpeg", quality);
        });

        // Release canvas memory immediately
        canvas.width = 0;
        canvas.height = 0;

        if (pageBlob) {
          const imgBytes = await pageBlob.arrayBuffer();
          const embeddedImage = await newPdfDoc.embedJpg(imgBytes);

          const newPage = newPdfDoc.addPage([clampedWidth, clampedHeight]);
          newPage.drawImage(embeddedImage, {
            x: 0,
            y: 0,
            width: clampedWidth,
            height: clampedHeight,
          });
        }
      }
    }

    const finalPdfBytes = await newPdfDoc.save({ useObjectStreams: true });
    const finalBlob = new Blob([finalPdfBytes.buffer as ArrayBuffer], {
      type: "application/pdf",
    });

    return {
      blob: finalBlob,
      size: finalBlob.size,
      pageCount: totalPages,
    };
  } catch (err) {
    console.warn("PDF rasterization fallback error:", err);
    return null;
  }
}
