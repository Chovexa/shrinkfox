"use client";

import React from "react";
import { FileItem } from "@/types";
import { formatBytes, formatOutputFilename, downloadBlob } from "@/lib/utils";
import { Download, Trash2, FileText, ArrowRight, Loader2, CheckCircle2, TrendingDown, AlertTriangle } from "lucide-react";

interface FileItemCardProps {
  item: FileItem;
  onRemove: (id: string) => void;
  onRetry: (item: FileItem) => void;
}

export const FileItemCard: React.FC<FileItemCardProps> = ({
  item,
  onRemove,
  onRetry,
}) => {
  const isImage = item.fileType === "image";
  const isCompleted = item.status === "completed";
  const isProcessing = item.status === "processing";
  const isError = item.status === "error";

  const handleDownload = () => {
    if (item.compressedBlob) {
      const outputName = formatOutputFilename(
        item.name,
        item.compressedBlob.type || item.file.type
      );
      downloadBlob(item.compressedBlob, outputName);
    }
  };

  return (
    <div
      className={`rounded-2xl p-4 transition-all duration-200 border bg-white ${
        isCompleted
          ? "border-[#EAE8E2] shadow-sm hover:shadow-md"
          : isError
          ? "border-rose-200 bg-rose-50/40"
          : "border-stone-200"
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left: Thumbnail & Details */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {/* Thumbnail / Icon */}
          <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 flex-shrink-0 flex items-center justify-center shadow-inner">
            {isImage && (item.compressedPreviewUrl || item.originalPreviewUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.compressedPreviewUrl || item.originalPreviewUrl}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <FileText className="w-7 h-7 text-rose-500" />
            )}

            {isCompleted && (
              <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                <CheckCircle2 className="w-3 h-3" />
              </div>
            )}
          </div>

          {/* Name & Size metrics */}
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-bold text-stone-900 truncate" title={item.name}>
              {item.name}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-stone-500 font-medium">
                {formatBytes(item.originalSize)}
              </span>

              {isCompleted && item.compressedSize !== undefined && (
                <>
                  <ArrowRight className="w-3 h-3 text-stone-400" />
                  <span className="font-extrabold text-stone-900">
                    {formatBytes(item.compressedSize)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <TrendingDown className="w-3 h-3 text-emerald-600" />
                    Saved {item.compressionRatio}%
                  </span>
                </>
              )}
            </div>

            {/* Error Message */}
            {isError && (
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-700 pt-0.5">
                <AlertTriangle className="w-3 h-3 text-rose-500 flex-shrink-0" />
                <span className="truncate" title={item.errorMessage || "Compression failed."}>
                  {item.errorMessage || "Compression failed."}
                </span>
              </div>
            )}

            {/* Success notification badge */}
            {isCompleted && item.compressedSize !== undefined && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 pt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Compressed successfully to {formatBytes(item.compressedSize)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
          {isProcessing && (
            <div className="flex items-center gap-1.5 text-xs text-stone-600 font-semibold px-3 py-1.5 bg-stone-100 rounded-lg border border-stone-200/80">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600" />
              <span>Compressing...</span>
            </div>
          )}

          {isError && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onRetry(item)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-800 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {isCompleted && (
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-stone-900 hover:bg-stone-800 text-white shadow-sm hover:shadow transition-all active:scale-[0.98]"
            >
              <Download className="w-4 h-4 text-stone-300" />
              <span>Download</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="p-2 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-stone-100 transition-colors"
            title="Remove"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar when compressing */}
      {isProcessing && (
        <div className="w-full bg-stone-100 rounded-full h-1 mt-3 overflow-hidden">
          <div
            className="bg-orange-500 h-full transition-all duration-200"
            style={{ width: `${Math.max(15, item.progress)}%` }}
          />
        </div>
      )}
    </div>
  );
};
