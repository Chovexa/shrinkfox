"use client";

import React, { forwardRef } from "react";
import { FileItem, BatchStats } from "@/types";
import { FileItemCard } from "./FileItemCard";
import { formatBytes } from "@/lib/utils";
import { Download, Trash2, CheckCircle2, Layers } from "lucide-react";

interface FileListProps {
  items: FileItem[];
  stats: BatchStats;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onDownloadAllZip: () => void;
  onRetry: (item: FileItem) => void;
  isZipping?: boolean;
}

export const FileList = forwardRef<HTMLDivElement, FileListProps>(
  (
    {
      items,
      stats,
      onRemove,
      onClearAll,
      onDownloadAllZip,
      onRetry,
      isZipping = false,
    },
    ref
  ) => {
    if (items.length === 0) return null;

    const completedCount = items.filter((i) => i.status === "completed").length;
    const isAllCompleted = completedCount === items.length && items.length > 0;

    return (
      <div ref={ref} id="results-section" className="w-full space-y-3 pt-2 scroll-mt-20">
        {/* Batch Header Bar */}
        <div className="bg-white border border-[#EAE8E2] rounded-2xl p-4 shadow-[0_2px_12px_-3px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Stats summary */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 flex items-center justify-center text-orange-600 flex-shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-stone-900">
                  Compressed Results ({completedCount} of {items.length} Ready)
                </span>
                {isAllCompleted && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> All Done
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                {formatBytes(stats.totalOriginalBytes)} ➔{" "}
                <strong className="text-stone-900 font-bold">{formatBytes(stats.totalCompressedBytes)}</strong>
                {stats.overallSavingsPercentage > 0 && (
                  <span className="text-emerald-700 font-extrabold ml-1.5 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/60">
                    Saved {stats.overallSavingsPercentage}% overall
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Batch Actions */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClearAll}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
            >
              Clear All
            </button>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={onDownloadAllZip}
                disabled={isZipping}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-stone-900 hover:bg-stone-800 text-white shadow-sm hover:shadow transition-all active:scale-[0.98] disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-stone-300" />
                <span>{isZipping ? "Creating ZIP..." : `Download All (${completedCount} Files)`}</span>
              </button>
            )}
          </div>
        </div>

        {/* Files List */}
        <div className="space-y-2.5">
          {items.map((item) => (
            <FileItemCard
              key={item.id}
              item={item}
              onRemove={onRemove}
              onRetry={onRetry}
            />
          ))}
        </div>
      </div>
    );
  }
);

FileList.displayName = "FileList";
