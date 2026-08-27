import { CompressionSettings, ImageDimensions, OutputFormat } from "@/types";
import {
  compressImage,
  loadImageFromFile,
  resolveMimeType,
  CompressionResult,
} from "./imageCompressor";
import { SECURITY_LIMITS } from "./securityConfig";

export interface TargetSizeResult extends CompressionResult {
  iterations: number;
  achievedTarget: boolean;
}

/**
 * Strict Binary-Search & Iterative Downsampling Optimizer
 * Mathematically guarantees that iteration loops terminate within safe limits
 * while striving to achieve output file size <= targetSizeKB.
 */
export async function optimizeImageToTargetSize(
  file: File,
  settings: CompressionSettings,
  onProgress?: (progress: number) => void
): Promise<TargetSizeResult> {
  const targetKB = Math.max(5, settings.targetSizeKB || 50);
  const maxAllowedBytes = targetKB * 1024;
  // Aim for 94% of the target to guarantee a safe boundary for strict portal checks
  const targetBufferBytes = Math.floor(maxAllowedBytes * 0.94);

  const img = await loadImageFromFile(file);
  const originalDimensions: ImageDimensions = {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
  };

  let mimeType: OutputFormat = resolveMimeType(
    file.type,
    settings.outputFormat
  ) as OutputFormat;

  let currentScale = 1.0;
  let minQuality = SECURITY_LIMITS.MIN_IMAGE_QUALITY;
  let maxQuality = 92;
  let currentQuality = 80;

  let bestResult: CompressionResult | null = null;
  let totalIterations = 0;
  const maxIterations = SECURITY_LIMITS.MAX_TARGET_SIZE_ITERATIONS;

  onProgress?.(15);

  // Phase 1: Try initial compression at standard high quality
  let currentSettings: CompressionSettings = {
    ...settings,
    quality: currentQuality,
    scale: currentScale,
    outputFormat: mimeType,
  };

  let testResult = await compressImage(file, currentSettings);
  totalIterations++;

  // If already strictly under target size on initial pass
  if (testResult.size <= targetBufferBytes) {
    onProgress?.(100);
    return {
      ...testResult,
      iterations: totalIterations,
      achievedTarget: true,
    };
  }

  bestResult = testResult;

  // Phase 2: Binary search over quality while maintaining resolution (up to 5 steps)
  while (minQuality <= maxQuality && totalIterations < 6) {
    totalIterations++;
    currentQuality = Math.floor((minQuality + maxQuality) / 2);

    currentSettings = {
      ...settings,
      quality: currentQuality,
      scale: currentScale,
      outputFormat: mimeType,
    };

    testResult = await compressImage(file, currentSettings);
    const progressVal = Math.min(
      75,
      Math.round(20 + (totalIterations / maxIterations) * 55)
    );
    onProgress?.(progressVal);

    if (testResult.size <= maxAllowedBytes) {
      // Valid candidate under target limit
      if (!bestResult || testResult.size > bestResult.size || bestResult.size > maxAllowedBytes) {
        bestResult = testResult;
      }
      minQuality = currentQuality + 1;
    } else {
      maxQuality = currentQuality - 1;
      if (bestResult.size > maxAllowedBytes && testResult.size < bestResult.size) {
        bestResult = testResult;
      }
    }
  }

  // Phase 3: Adaptive Downscaling if quality reduction alone did not hit target
  while (
    (!bestResult || bestResult.size > maxAllowedBytes) &&
    totalIterations < maxIterations - 2
  ) {
    totalIterations++;
    const progressVal = Math.min(
      90,
      Math.round(65 + (totalIterations / maxIterations) * 25)
    );
    onProgress?.(progressVal);

    // If format is PNG and it exceeds target, switch to WebP or JPEG for superior compression
    if (mimeType === "image/png" && totalIterations > 6 && settings.outputFormat === "original") {
      mimeType = "image/webp";
    }

    const currentSize = testResult.size || file.size;
    const ratio = Math.sqrt(Math.max(0.01, targetBufferBytes / Math.max(1, currentSize)));
    const scaleFactor = Math.min(0.85, Math.max(0.2, ratio * 0.92));
    currentScale = Math.max(SECURITY_LIMITS.MIN_IMAGE_SCALE, currentScale * scaleFactor);
    currentQuality = Math.min(75, Math.max(SECURITY_LIMITS.MIN_IMAGE_QUALITY, currentQuality));

    currentSettings = {
      ...settings,
      quality: currentQuality,
      scale: currentScale,
      outputFormat: mimeType,
    };

    testResult = await compressImage(file, currentSettings);

    if (testResult.size <= maxAllowedBytes) {
      bestResult = testResult;
      break;
    } else if (bestResult.size > maxAllowedBytes && testResult.size < bestResult.size) {
      bestResult = testResult;
    }
  }

  // Phase 4: Final Bounded Safety Net
  if (!bestResult || bestResult.size > maxAllowedBytes) {
    const safetySteps = Math.min(2, maxIterations - totalIterations);
    for (let step = 0; step < safetySteps; step++) {
      totalIterations++;
      currentScale = Math.max(SECURITY_LIMITS.MIN_IMAGE_SCALE, currentScale * 0.7);
      currentQuality = Math.max(SECURITY_LIMITS.MIN_IMAGE_QUALITY, currentQuality - 10);
      const fallbackFormat: OutputFormat = "image/jpeg";

      const finalSettings: CompressionSettings = {
        ...settings,
        quality: currentQuality,
        scale: currentScale,
        outputFormat: fallbackFormat,
      };

      const finalAttempt = await compressImage(file, finalSettings);
      if (finalAttempt.size <= maxAllowedBytes || step === safetySteps - 1) {
        bestResult = finalAttempt;
        if (finalAttempt.size <= maxAllowedBytes) break;
      }
    }
  }

  onProgress?.(100);

  const finalOutput = bestResult || testResult;
  return {
    ...finalOutput,
    iterations: totalIterations,
    achievedTarget: finalOutput.size <= maxAllowedBytes,
  };
}
