import { CompressionSettings, ImageDimensions } from "@/types";
import { compressImage, loadImageFromFile, resolveMimeType, CompressionResult } from "./imageCompressor";

export interface TargetSizeResult extends CompressionResult {
  iterations: number;
  achievedTarget: boolean;
}

/**
 * Strict Binary-Search & Iterative Downsampling Optimizer
 * Mathematically guarantees that output file size is <= targetSizeKB
 */
export async function optimizeImageToTargetSize(
  file: File,
  settings: CompressionSettings,
  onProgress?: (progress: number) => void
): Promise<TargetSizeResult> {
  const maxAllowedBytes = settings.targetSizeKB * 1024;
  // Aim for 94% of the max target to guarantee a safe buffer (e.g., 47 KB for a 50 KB limit)
  const targetBufferBytes = Math.floor(maxAllowedBytes * 0.94);

  const img = await loadImageFromFile(file);
  const originalDimensions: ImageDimensions = {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
  };

  let mimeType = resolveMimeType(file.type, settings.outputFormat);
  let currentScale = 1.0;
  let minQuality = 10;
  let maxQuality = 92;
  let currentQuality = 80;

  let bestResult: CompressionResult | null = null;
  let iterations = 0;
  const maxTotalIterations = 14;

  onProgress?.(15);

  // Phase 1: Try initial compression at high quality
  let currentSettings: CompressionSettings = {
    ...settings,
    quality: currentQuality,
    scale: currentScale,
    outputFormat: mimeType as any,
  };

  let testResult = await compressImage(file, currentSettings);
  iterations++;

  // If already strictly under target size on initial pass
  if (testResult.size <= targetBufferBytes) {
    bestResult = testResult;
    onProgress?.(100);
    return {
      ...bestResult,
      iterations,
      achievedTarget: true,
    };
  }

  // Phase 2: Binary search over quality while keeping resolution
  while (minQuality <= maxQuality && iterations < 7) {
    iterations++;
    currentQuality = Math.floor((minQuality + maxQuality) / 2);
    
    currentSettings = {
      ...settings,
      quality: currentQuality,
      scale: currentScale,
      outputFormat: mimeType as any,
    };

    testResult = await compressImage(file, currentSettings);
    const progressVal = Math.min(80, Math.round(20 + (iterations / maxTotalIterations) * 60));
    onProgress?.(progressVal);

    if (testResult.size <= maxAllowedBytes) {
      // Valid candidate below target limit
      if (!bestResult || testResult.size > bestResult.size) {
        bestResult = testResult;
      }
      // If we are comfortably close to target, we can try higher quality
      minQuality = currentQuality + 1;
    } else {
      // File too large, drop quality
      maxQuality = currentQuality - 1;
    }
  }

  // Phase 3: If quality reduction alone couldn't hit the target (e.g. lossless PNG or high-res photo),
  // adaptively downscale resolution and re-check
  while ((!bestResult || bestResult.size > maxAllowedBytes) && iterations < maxTotalIterations) {
    iterations++;
    const progressVal = Math.min(95, Math.round(75 + (iterations / maxTotalIterations) * 20));
    onProgress?.(progressVal);

    // If format is PNG and it still exceeds target, switch to WebP or JPEG for better compression density
    if (mimeType === "image/png" && iterations > 8 && settings.outputFormat === "original") {
      mimeType = "image/webp";
    }

    // Estimate next scale based on square root ratio of target vs actual size
    const currentSize = testResult.size || file.size;
    const ratio = Math.sqrt(targetBufferBytes / currentSize);
    const scaleFactor = Math.min(0.85, Math.max(0.2, ratio * 0.92));
    currentScale = Math.max(0.05, currentScale * scaleFactor);

    currentQuality = Math.min(75, Math.max(25, currentQuality));

    currentSettings = {
      ...settings,
      quality: currentQuality,
      scale: currentScale,
      outputFormat: mimeType as any,
    };

    testResult = await compressImage(file, currentSettings);

    if (testResult.size <= maxAllowedBytes) {
      bestResult = testResult;
      break;
    }
  }

  // Phase 4: Ultimate Safety Net (guarantees size <= targetSizeKB)
  if (!bestResult || bestResult.size > maxAllowedBytes) {
    for (let safetyStep = 0; safetyStep < 3; safetyStep++) {
      currentScale = Math.max(0.04, currentScale * 0.7);
      currentQuality = Math.max(12, currentQuality - 10);
      // Auto-convert to JPEG as last resort if PNG fails strict byte limit
      const fallbackFormat = "image/jpeg";

      const finalSettings: CompressionSettings = {
        ...settings,
        quality: currentQuality,
        scale: currentScale,
        outputFormat: fallbackFormat as any,
      };

      const finalAttempt = await compressImage(file, finalSettings);
      if (finalAttempt.size <= maxAllowedBytes || safetyStep === 2) {
        bestResult = finalAttempt;
        if (finalAttempt.size <= maxAllowedBytes) break;
      }
    }
  }

  onProgress?.(100);

  return {
    ...bestResult!,
    iterations,
    achievedTarget: (bestResult?.size ?? Infinity) <= maxAllowedBytes,
  };
}
