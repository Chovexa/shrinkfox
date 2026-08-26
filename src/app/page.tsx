"use client";

import React, { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { DropZone } from "@/components/DropZone";
import { CompressionControls } from "@/components/CompressionControls";
import { FileList } from "@/components/FileList";
import { ChovexaPromoBanner } from "@/components/ChovexaPromoBanner";
import { Footer } from "@/components/Footer";
import { DoodleAccents } from "@/components/DoodleAccents";
import { FaqSection } from "@/components/FaqSection";
import {
  FileItem,
  CompressionSettings,
  BatchStats,
} from "@/types";
import {
  generateId,
  calculateSavings,
} from "@/lib/utils";
import { compressImage } from "@/lib/imageCompressor";
import { optimizeImageToTargetSize } from "@/lib/targetSizeOptimizer";
import { compressPdf } from "@/lib/pdfCompressor";
import { downloadAllAsZip } from "@/lib/zipDownloader";
import { ShieldCheck, Flame, Lock, Target, Zap, Sparkles } from "lucide-react";

const DEFAULT_SETTINGS: CompressionSettings = {
  mode: "target-size",
  targetSizeKB: 50,
  quality: 80,
  scale: 1.0,
  outputFormat: "original",
  preserveExif: false,
  pdfDpi: 150,
};

export default function Home() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [settings, setSettings] = useState<CompressionSettings>(DEFAULT_SETTINGS);
  const [isZipping, setIsZipping] = useState<boolean>(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Calculate batch metrics
  const stats: BatchStats = useMemo(() => {
    let totalOriginalBytes = 0;
    let totalCompressedBytes = 0;
    let completedFiles = 0;

    files.forEach((file) => {
      totalOriginalBytes += file.originalSize;
      if (file.status === "completed" && file.compressedSize !== undefined) {
        totalCompressedBytes += file.compressedSize;
        completedFiles++;
      } else {
        totalCompressedBytes += file.originalSize;
      }
    });

    const overallSavings = calculateSavings(totalOriginalBytes, totalCompressedBytes);

    return {
      totalFiles: files.length,
      completedFiles,
      totalOriginalBytes,
      totalCompressedBytes,
      overallSavingsPercentage: overallSavings,
    };
  }, [files]);

  // Auto-scroll down smoothly to results when new files are added
  useEffect(() => {
    if (files.length > 0) {
      const timer = setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [files.length]);

  // Process a single file item with current settings
  const processFileItem = useCallback(
    async (item: FileItem, currentSettings: CompressionSettings) => {
      const activeSettings = {
        ...currentSettings,
        ...(item.customSettings || {}),
      };

      setFiles((prev) =>
        prev.map((f) =>
          f.id === item.id ? { ...f, status: "processing", progress: 20 } : f
        )
      );

      try {
        if (item.fileType === "image") {
          let resultBlob: Blob;
          let compressedDimensions = item.originalDimensions;
          let compressedSize = 0;

          const progressHandler = (progress: number) => {
            setFiles((prev) =>
              prev.map((f) => (f.id === item.id ? { ...f, progress } : f))
            );
          };

          if (activeSettings.mode === "target-size") {
            const optResult = await optimizeImageToTargetSize(
              item.file,
              activeSettings,
              progressHandler
            );
            resultBlob = optResult.blob;
            compressedDimensions = optResult.dimensions;
            compressedSize = optResult.size;
          } else {
            const compResult = await compressImage(
              item.file,
              activeSettings,
              progressHandler
            );
            resultBlob = compResult.blob;
            compressedDimensions = compResult.dimensions;
            compressedSize = compResult.size;
          }

          const compressedPreviewUrl = URL.createObjectURL(resultBlob);
          const ratio = calculateSavings(item.originalSize, compressedSize);

          setFiles((prev) =>
            prev.map((f) =>
              f.id === item.id
                ? {
                    ...f,
                    status: "completed",
                    progress: 100,
                    compressedBlob: resultBlob,
                    compressedSize,
                    compressedDimensions,
                    compressedPreviewUrl,
                    compressionRatio: ratio,
                  }
                : f
            )
          );
        } else if (item.fileType === "pdf") {
          // PDF compression
          const pdfResult = await compressPdf(
            item.file,
            activeSettings,
            (progress) => {
              setFiles((prev) =>
                prev.map((f) => (f.id === item.id ? { ...f, progress } : f))
              );
            }
          );

          const ratio = calculateSavings(item.originalSize, pdfResult.size);

          setFiles((prev) =>
            prev.map((f) =>
              f.id === item.id
                ? {
                    ...f,
                    status: "completed",
                    progress: 100,
                    compressedBlob: pdfResult.blob,
                    compressedSize: pdfResult.size,
                    compressionRatio: ratio,
                  }
                : f
            )
          );
        }
      } catch (err: any) {
        console.error("Compression failed for file:", item.name, err);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: "error",
                  progress: 0,
                  errorMessage: err?.message || "Failed to compress file.",
                }
              : f
          )
        );
      }
    },
    []
  );

  // Handle addition of new files
  const handleFilesSelected = useCallback(
    (newFiles: File[]) => {
      const newItems: FileItem[] = newFiles.map((file) => {
        const isImage = file.type.startsWith("image/");
        const previewUrl = URL.createObjectURL(file);
        const id = generateId();

        return {
          id,
          file,
          name: file.name,
          fileType: isImage ? "image" : "pdf",
          originalSize: file.size,
          originalPreviewUrl: previewUrl,
          status: "idle",
          progress: 0,
        };
      });

      setFiles((prev) => [...prev, ...newItems]);

      // Process newly added items
      newItems.forEach((item) => {
        if (item.fileType === "image") {
          const img = new Image();
          img.src = item.originalPreviewUrl;
          img.onload = () => {
            item.originalDimensions = {
              width: img.naturalWidth || img.width,
              height: img.naturalHeight || img.height,
            };
            processFileItem(item, settings);
          };
          img.onerror = () => {
            processFileItem(item, settings);
          };
        } else {
          processFileItem(item, settings);
        }
      });
    },
    [processFileItem, settings]
  );

  // Re-compress files when preset or settings change
  const handleSettingsChange = (newSettings: CompressionSettings) => {
    setSettings(newSettings);
    files.forEach((file) => {
      processFileItem(file, newSettings);
    });
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.originalPreviewUrl) URL.revokeObjectURL(target.originalPreviewUrl);
      if (target?.compressedPreviewUrl) URL.revokeObjectURL(target.compressedPreviewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleClearAll = () => {
    files.forEach((f) => {
      if (f.originalPreviewUrl) URL.revokeObjectURL(f.originalPreviewUrl);
      if (f.compressedPreviewUrl) URL.revokeObjectURL(f.compressedPreviewUrl);
    });
    setFiles([]);
  };

  const handleDownloadAllZip = async () => {
    if (files.length === 0) return;
    setIsZipping(true);
    try {
      await downloadAllAsZip(files);
    } catch (err: any) {
      alert(err?.message || "Failed to package ZIP archive.");
    } finally {
      setIsZipping(false);
    }
  };

  const handleRetry = (item: FileItem) => {
    processFileItem(item, settings);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900 relative overflow-x-hidden">
      <Navbar />

      {/* Hand-Drawn Doodle & Sketch Floating Background Layer on Desktop */}
      <DoodleAccents />

      {/* Main 2-Column Responsive Workspace */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 items-start space-y-8 lg:space-y-0">
          
          {/* LEFT COLUMN (lg:col-span-5): Hero info + Preset Controls + Trust Pills */}
          <div className="lg:col-span-5 space-y-6">
            {/* Hero Heading & Subtitle */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-stone-900 tracking-tight leading-[1.15]">
                Compress Files <br />
                <span className="text-orange-600">Under Exact Limits.</span>
              </h1>
              
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                100% in-browser, zero server uploads. Select your portal size requirement (&lt;50KB, &lt;100KB) and drop your files.
              </p>
            </div>

            {/* Target Size Presets Card */}
            <CompressionControls
              settings={settings}
              onChange={handleSettingsChange}
            />

            {/* Lightweight Trust Pills Grid */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="p-3 rounded-xl bg-white border border-[#EAE8E2] text-center space-y-1 shadow-sm">
                <Lock className="w-4 h-4 text-emerald-600 mx-auto" />
                <span className="text-[11px] font-bold text-stone-800 block">100% Private</span>
                <span className="text-[10px] text-stone-500 block leading-tight">Zero uploads</span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#EAE8E2] text-center space-y-1 shadow-sm">
                <Target className="w-4 h-4 text-orange-600 mx-auto" />
                <span className="text-[11px] font-bold text-stone-800 block">Strict Limits</span>
                <span className="text-[10px] text-stone-500 block leading-tight">≤ Target KB</span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#EAE8E2] text-center space-y-1 shadow-sm">
                <Zap className="w-4 h-4 text-indigo-600 mx-auto" />
                <span className="text-[11px] font-bold text-stone-800 block">Batch Export</span>
                <span className="text-[10px] text-stone-500 block leading-tight">Instant ZIP</span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (lg:col-span-7): DropZone + File Results + Chovexa Promo Banner */}
          <div className="lg:col-span-7 space-y-6">
            {/* Drag & Drop Upload Zone */}
            <DropZone onFilesSelected={handleFilesSelected} />

            {/* Active File Queue & Download Cards (With auto-scroll ref) */}
            {files.length > 0 && (
              <FileList
                ref={resultsRef}
                items={files}
                stats={stats}
                onRemove={handleRemoveFile}
                onClearAll={handleClearAll}
                onDownloadAllZip={handleDownloadAllZip}
                onRetry={handleRetry}
                isZipping={isZipping}
              />
            )}

            {/* Chovexa Studio Banner */}
            <ChovexaPromoBanner />
          </div>

        </div>

        {/* Semantic FAQ & Entity Knowledge Section for AEO / GEO */}
        <FaqSection />
      </main>

      <Footer />
    </div>
  );
}
