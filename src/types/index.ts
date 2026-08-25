export type CompressionMode = 'target-size' | 'manual';

export type OutputFormat = 'original' | 'image/jpeg' | 'image/png' | 'image/webp';

export type TargetSizePreset = 50 | 100 | 200 | 500 | 'custom';

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface CompressionSettings {
  mode: CompressionMode;
  targetSizeKB: number;           // Target size in Kilobytes (e.g. 50, 100, 200, 500 or custom)
  quality: number;                // 1 to 100 (for manual mode)
  scale: number;                  // 0.1 to 1.0 (resolution multiplier)
  outputFormat: OutputFormat;     // Target format
  preserveExif: boolean;          // Keep metadata or strip to maximize byte savings
  pdfDpi: number;                 // 72, 100, 150, 200, 300 for PDF rendering/recompression
}

export type FileStatus = 'idle' | 'processing' | 'completed' | 'error';

export interface FileItem {
  id: string;
  file: File;
  name: string;
  fileType: 'image' | 'pdf';
  originalSize: number;
  originalDimensions?: ImageDimensions;
  originalPreviewUrl: string;
  
  // Processing status
  status: FileStatus;
  progress: number;               // 0 to 100
  
  // Output data
  compressedBlob?: Blob;
  compressedSize?: number;
  compressedDimensions?: ImageDimensions;
  compressedPreviewUrl?: string;
  compressionRatio?: number;      // % reduction (e.g. 64 for 64% saved)
  
  // Per-file customization
  customSettings?: Partial<CompressionSettings>;
  errorMessage?: string;
}

export interface BatchStats {
  totalFiles: number;
  completedFiles: number;
  totalOriginalBytes: number;
  totalCompressedBytes: number;
  overallSavingsPercentage: number;
}

export interface ComparisonModalState {
  isOpen: boolean;
  item: FileItem | null;
  mode: 'split' | 'side-by-side';
}
