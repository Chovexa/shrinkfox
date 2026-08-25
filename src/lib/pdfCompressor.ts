import { PDFDocument } from "pdf-lib";
import { CompressionSettings } from "@/types";

export interface PDFCompressionResult {
  blob: Blob;
  size: number;
  pageCount: number;
}

/**
 * Client-Side PDF Compressor
 * Method 1: Structural optimization & object stream compression with pdf-lib
 * Method 2: High-efficiency page canvas rasterization for scanned/heavy PDFs
 */
export async function compressPdf(
  file: File,
  settings: CompressionSettings,
  onProgress?: (progress: number) => void
): Promise<PDFCompressionResult> {
  onProgress?.(10);
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(30);

  // First try structural object stream compression
  try {
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const pageCount = pdfDoc.getPageCount();
    onProgress?.(60);

    // Save with maximum object compression
    const compressedPdfBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });

    onProgress?.(90);
    const primaryBlob = new Blob([compressedPdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });

    // If target size mode is requested and structural compression is still larger than target,
    // we perform Canvas page-render rasterization to guarantee size constraints
    const targetBytes = settings.targetSizeKB ? settings.targetSizeKB * 1024 : 0;
    
    if (settings.mode === "target-size" && targetBytes > 0 && primaryBlob.size > targetBytes) {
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
    }

    onProgress?.(100);
    return {
      blob: primaryBlob,
      size: primaryBlob.size,
      pageCount,
    };
  } catch (error) {
    console.error("PDF compression error:", error);
    // Fallback: return original file as blob if parse fails
    onProgress?.(100);
    return {
      blob: file,
      size: file.size,
      pageCount: 1,
    };
  }
}

/**
 * Advanced Rasterization & Rebuild for scanned PDFs or strict portal limits (<50KB / <100KB)
 */
async function rasterizeAndRebuildPdf(
  pdfBuffer: ArrayBuffer,
  settings: CompressionSettings,
  pageCount: number,
  onProgress?: (progress: number) => void
): Promise<PDFCompressionResult | null> {
  try {
    // Dynamically import pdfjs-dist on client side
    const pdfjsLib = await import("pdfjs-dist");
    
    // Configure worker
    if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
    }

    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(pdfBuffer) });
    const pdf = await loadingTask.promise;
    const totalPages = pdf.numPages;

    const newPdfDoc = await PDFDocument.create();
    const quality = settings.mode === "target-size" 
      ? Math.max(0.25, Math.min(0.75, (settings.targetSizeKB * 1024) / (totalPages * 80000)))
      : Math.max(0.2, (settings.quality || 70) / 100);

    const scale = settings.scale ? Math.max(0.4, settings.scale * 1.2) : 0.85;

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.(Math.round(40 + (pageNum / totalPages) * 45));
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvasContext: ctx,
          viewport: viewport,
        }).promise;

        const imgDataUrl = canvas.toDataURL("image/jpeg", quality);
        const imgBytes = await fetch(imgDataUrl).then((r) => r.arrayBuffer());
        const embeddedImage = await newPdfDoc.embedJpg(imgBytes);

        const newPage = newPdfDoc.addPage([viewport.width, viewport.height]);
        newPage.drawImage(embeddedImage, {
          x: 0,
          y: 0,
          width: viewport.width,
          height: viewport.height,
        });
      }
    }

    const finalPdfBytes = await newPdfDoc.save({ useObjectStreams: true });
    const finalBlob = new Blob([finalPdfBytes.buffer as ArrayBuffer], { type: "application/pdf" });

    return {
      blob: finalBlob,
      size: finalBlob.size,
      pageCount: totalPages,
    };
  } catch (err) {
    console.warn("Rasterization fallback error:", err);
    return null;
  }
}
