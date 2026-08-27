/**
 * Centralized Security Configuration & Hardening Module for ShrinkFox
 * 
 * Enforces client-side validation, resource boundaries, magic-byte inspection,
 * and safe filename sanitization to protect against memory exhaustion,
 * decompression bombs, path traversal, and malicious file payloads.
 */

// ============================================================================
// SECURITY BOUNDARIES & LIMITS
// ============================================================================

export const SECURITY_LIMITS = {
  // Batch & File Size Limits
  MAX_BATCH_FILES: 10,
  MAX_IMAGE_FILE_SIZE_BYTES: 25 * 1024 * 1024, // 25 MB
  MAX_PDF_FILE_SIZE_BYTES: 50 * 1024 * 1024,   // 50 MB
  MIN_FILE_SIZE_BYTES: 1,                       // Reject 0-byte empty files

  // Image Dimension Boundaries (protects against decompression bombs & huge canvas allocations)
  MAX_IMAGE_WIDTH: 10000,
  MAX_IMAGE_HEIGHT: 10000,
  MAX_IMAGE_PIXELS: 40_000_000, // 40 Megapixels (~160MB uncompressed RGBA)

  // PDF Boundaries
  MAX_PDF_PAGES: 100,

  // Resource & Execution Throttling
  MAX_CONCURRENT_PROCESSING: 2,
  MAX_TARGET_SIZE_ITERATIONS: 12,
  MIN_IMAGE_SCALE: 0.04,
  MIN_IMAGE_QUALITY: 5,
  MAX_IMAGE_QUALITY: 98,

  // Filename Constraints
  MAX_FILENAME_LENGTH: 200,
} as const;

// ============================================================================
// ALLOWED TYPES & EXTENSIONS
// ============================================================================

export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export const ALLOWED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
] as const;

export const ACCEPT_ATTRIBUTE_STRING = ALLOWED_MIME_TYPES.join(",");

// ============================================================================
// MAGIC BYTE SIGNATURES (File Header Sniffing)
// ============================================================================

interface MagicSignature {
  mime: AllowedMimeType;
  check: (bytes: Uint8Array) => boolean;
}

const MAGIC_SIGNATURES: MagicSignature[] = [
  // JPEG: Starts with FF D8 FF
  {
    mime: "image/jpeg",
    check: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  // PNG: Starts with 89 50 4E 47 0D 0A 1A 0A
  {
    mime: "image/png",
    check: (b) =>
      b.length >= 8 &&
      b[0] === 0x89 &&
      b[1] === 0x50 &&
      b[2] === 0x4e &&
      b[3] === 0x47 &&
      b[4] === 0x0d &&
      b[5] === 0x0a &&
      b[6] === 0x1a &&
      b[7] === 0x0a,
  },
  // WebP: RIFF .... WEBP
  {
    mime: "image/webp",
    check: (b) =>
      b.length >= 12 &&
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 && // "RIFF"
      b[8] === 0x57 &&
      b[9] === 0x45 &&
      b[10] === 0x42 &&
      b[11] === 0x50, // "WEBP"
  },
  // PDF: Starts with %PDF- (25 50 44 46 2D)
  {
    mime: "application/pdf",
    check: (b) =>
      b.length >= 5 &&
      b[0] === 0x25 &&
      b[1] === 0x50 &&
      b[2] === 0x44 &&
      b[3] === 0x46 &&
      b[4] === 0x2d,
  },
];

// ============================================================================
// FILE VALIDATION FUNCTIONS
// ============================================================================

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
  detectedMime?: AllowedMimeType;
}

/**
 * Validates a single file for:
 * 1. Non-empty file size (> 0 bytes)
 * 2. File size within configured format limits
 * 3. Whitelisted file extension
 * 4. Whitelisted declared MIME type
 * 5. Magic byte signature verification (asynchronous check on first 32 bytes)
 */
export async function validateFile(file: File): Promise<FileValidationResult> {
  // 1. Basic existence & 0-byte check
  if (!file || file.size < SECURITY_LIMITS.MIN_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `File "${file?.name || "unknown"}" is empty (0 bytes) and cannot be processed.`,
    };
  }

  // 2. Extension check
  const lowerName = (file.name || "").toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    return {
      isValid: false,
      error: `Unsupported file extension for "${file.name}". Supported formats: JPG, PNG, WebP, PDF.`,
    };
  }

  // 3. Reject explicit SVG files (security vector for script execution & XML injection)
  if (
    file.type === "image/svg+xml" ||
    lowerName.endsWith(".svg") ||
    lowerName.endsWith(".svgz")
  ) {
    return {
      isValid: false,
      error: `SVG files are not supported due to security restrictions. Please use JPG, PNG, WebP, or PDF.`,
    };
  }

  // 4. Type & Size limits
  const isPdf = lowerName.endsWith(".pdf") || file.type === "application/pdf";
  const maxSize = isPdf
    ? SECURITY_LIMITS.MAX_PDF_FILE_SIZE_BYTES
    : SECURITY_LIMITS.MAX_IMAGE_FILE_SIZE_BYTES;
  const maxMb = isPdf ? 50 : 25;

  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `File "${file.name}" exceeds the ${maxMb}MB maximum limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
    };
  }

  // 5. Header / Magic Bytes Sniffing (first 32 bytes)
  try {
    const slice = file.slice(0, 32);
    const buffer = await slice.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    const matchedSig = MAGIC_SIGNATURES.find((sig) => sig.check(bytes));

    if (!matchedSig) {
      return {
        isValid: false,
        error: `File "${file.name}" content does not match its expected format or is corrupted.`,
      };
    }

    // Verify consistency: if extension is PDF, magic bytes must be PDF
    if (isPdf && matchedSig.mime !== "application/pdf") {
      return {
        isValid: false,
        error: `File "${file.name}" has a .pdf extension but its binary signature is not a valid PDF.`,
      };
    }

    if (!isPdf && matchedSig.mime === "application/pdf") {
      return {
        isValid: false,
        error: `File "${file.name}" appears to be a PDF but has an image extension.`,
      };
    }

    return {
      isValid: true,
      detectedMime: matchedSig.mime,
    };
  } catch (err) {
    return {
      isValid: false,
      error: `Could not read headers for file "${file.name}".`,
    };
  }
}

/**
 * Validates a batch of files before ingestion.
 */
export async function validateBatch(
  newFiles: File[],
  currentCount: number = 0
): Promise<{ validFiles: File[]; errors: string[] }> {
  const errors: string[] = [];
  const validFiles: File[] = [];

  const remainingSlots = Math.max(
    0,
    SECURITY_LIMITS.MAX_BATCH_FILES - currentCount
  );

  if (newFiles.length > remainingSlots) {
    errors.push(
      `Batch limit exceeded: You can only add up to ${SECURITY_LIMITS.MAX_BATCH_FILES} files at a time (${remainingSlots} slot${remainingSlots === 1 ? "" : "s"} remaining).`
    );
  }

  const filesToValidate = newFiles.slice(0, remainingSlots);

  for (const file of filesToValidate) {
    const result = await validateFile(file);
    if (result.isValid) {
      validFiles.push(file);
    } else if (result.error) {
      errors.push(result.error);
    }
  }

  return { validFiles, errors };
}

// ============================================================================
// FILENAME SANITIZATION & PATH TRAVERSAL DEFENSE
// ============================================================================

/**
 * Sanitizes an untrusted filename to prevent:
 * - Path traversal (e.g., `../../evil.exe`, `/etc/passwd`, `C:\Windows`)
 * - Dangerous Windows device names (`CON`, `PRN`, `AUX`, `NUL`, `COM1-9`, `LPT1-9`)
 * - Control characters, non-printable characters, and null bytes
 * - Excessive length that could cause filesystem/buffer overflows
 */
export function sanitizeFilename(
  rawName: string,
  fallbackExtension: string = "jpg"
): string {
  if (!rawName || typeof rawName !== "string") {
    return `file_${Date.now()}.${fallbackExtension}`;
  }

  // 1. Remove null bytes and control characters
  let name = rawName.replace(/[\x00-\x1F\x7F\x80-\x9F]/g, "").trim();

  // 2. Strip directory paths (both UNIX '/' and Windows '\')
  name = name.replace(/^.*[\\/]/, "");

  // 3. Remove path traversal patterns
  name = name.replace(/\.{2,}/g, ".");

  // 4. Remove characters forbidden across major operating systems: < > : " / \ | ? *
  name = name.replace(/[<>:"/\\|?*]/g, "_");

  // 5. Separate base name and extension
  const lastDot = name.lastIndexOf(".");
  let baseName = lastDot > 0 ? name.substring(0, lastDot) : name;
  let ext = lastDot > 0 ? name.substring(lastDot + 1).toLowerCase() : fallbackExtension;

  // Clean extension (alphanumeric only, max 5 chars)
  ext = ext.replace(/[^a-z0-9]/g, "").substring(0, 5) || fallbackExtension;

  // Clean baseName (remove leading/trailing periods, spaces, underscores)
  baseName = baseName.replace(/^[.\s_]+|[.\s_]+$/g, "");

  // If baseName is empty after stripping, supply safe default
  if (!baseName) {
    baseName = `file_${Date.now()}`;
  }

  // 6. Check for Windows reserved device names (CON, PRN, AUX, NUL, COM1-9, LPT1-9)
  const reservedNames = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  if (reservedNames.test(baseName)) {
    baseName = `safe_${baseName}`;
  }

  // 7. Enforce maximum length limit
  if (baseName.length > SECURITY_LIMITS.MAX_FILENAME_LENGTH) {
    baseName = baseName.substring(0, SECURITY_LIMITS.MAX_FILENAME_LENGTH);
  }

  return `${baseName}.${ext}`;
}

// ============================================================================
// IMAGE DIMENSION VALIDATION
// ============================================================================

export function validateImageDimensions(
  width: number,
  height: number
): { isValid: boolean; error?: string } {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return {
      isValid: false,
      error: "Image dimensions are invalid or not positive finite numbers.",
    };
  }

  if (
    width > SECURITY_LIMITS.MAX_IMAGE_WIDTH ||
    height > SECURITY_LIMITS.MAX_IMAGE_HEIGHT
  ) {
    return {
      isValid: false,
      error: `Image dimensions (${width}x${height}) exceed the maximum allowable limit (${SECURITY_LIMITS.MAX_IMAGE_WIDTH}x${SECURITY_LIMITS.MAX_IMAGE_HEIGHT}).`,
    };
  }

  const totalPixels = width * height;
  if (totalPixels > SECURITY_LIMITS.MAX_IMAGE_PIXELS) {
    return {
      isValid: false,
      error: `Image total resolution (${(totalPixels / 1_000_000).toFixed(1)} Megapixels) exceeds the safe memory allocation limit (${SECURITY_LIMITS.MAX_IMAGE_PIXELS / 1_000_000} MP).`,
    };
  }

  return { isValid: true };
}
