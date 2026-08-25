"use client";

import React, { useState, useRef, useEffect } from "react";
import { ComparisonModalState } from "@/types";
import { formatBytes, formatOutputFilename, downloadBlob } from "@/lib/utils";
import {
  X,
  Download,
  SplitSquareVertical,
  Columns2,
  TrendingDown,
  Sparkles,
  ArrowLeftRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ComparisonModalProps {
  state: ComparisonModalState;
  onClose: () => void;
}

export const ComparisonModal: React.FC<ComparisonModalProps> = ({
  state,
  onClose,
}) => {
  const { isOpen, item } = state;
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [viewMode, setViewMode] = useState<"split" | "side-by-side">("split");
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const originalUrl = item.originalPreviewUrl;
  const compressedUrl = item.compressedPreviewUrl || item.originalPreviewUrl;

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const percent = (x / rect.width) * 100;
    setSliderPosition(percent);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    handlePointerMove(e);
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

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
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative z-10 w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-[#090e1a] border border-white/15 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0d1527]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-fox-500/20 border border-fox-500/40 flex items-center justify-center text-fox-400">
                <ArrowLeftRight className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white truncate max-w-md">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-400">Visual Quality Comparison</p>
              </div>
            </div>

            {/* View Mode Toggle & Close */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center p-1 bg-slate-900 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setViewMode("split")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold ${
                    viewMode === "split"
                      ? "bg-fox-500 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <SplitSquareVertical className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Split Slider</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("side-by-side")}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold ${
                    viewMode === "side-by-side"
                      ? "bg-fox-500 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Side by Side</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 px-6 py-2.5 bg-slate-950/70 border-b border-slate-800/80 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Original:</span>
              <span className="font-bold text-white">{formatBytes(item.originalSize)}</span>
              {item.originalDimensions && (
                <span className="text-slate-500 text-[11px] hidden sm:inline">
                  ({item.originalDimensions.width}×{item.originalDimensions.height}px)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Compressed:</span>
              <span className="font-bold text-emerald-400">
                {formatBytes(item.compressedSize || 0)}
              </span>
              {item.compressedDimensions && (
                <span className="text-slate-500 text-[11px] hidden sm:inline">
                  ({item.compressedDimensions.width}×{item.compressedDimensions.height}px)
                </span>
              )}
            </div>

            <div className="col-span-2 sm:col-span-1 flex items-center justify-end">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <TrendingDown className="w-3.5 h-3.5" />
                {item.compressionRatio}% Size Reduction
              </span>
            </div>
          </div>

          {/* Interactive Preview Canvas Area */}
          <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#050811] select-none min-h-[360px] max-h-[60vh]">
            {viewMode === "split" ? (
              /* Interactive Split-Slider */
              <div
                ref={containerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="relative max-w-3xl w-full h-full max-h-[55vh] flex items-center justify-center overflow-hidden rounded-xl border border-slate-800 cursor-ew-resize bg-slate-950"
              >
                {/* Background Image: Compressed */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={compressedUrl}
                  alt="Compressed"
                  className="w-full h-full object-contain pointer-events-none"
                />

                {/* Foreground Image: Original (Clipped by slider percentage) */}
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ width: `${sliderPosition}%` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalUrl}
                    alt="Original"
                    className="absolute top-0 left-0 max-w-none h-full object-contain"
                    style={{
                      width: containerRef.current ? `${containerRef.current.clientWidth}px` : "100%",
                    }}
                  />
                </div>

                {/* Slider Handle Divider */}
                <div
                  className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-fox-400 to-amber-500 shadow-[0_0_12px_rgba(249,115,22,0.8)] pointer-events-none"
                  style={{ left: `${sliderPosition}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-fox-500 text-white flex items-center justify-center shadow-lg border-2 border-white pointer-events-auto cursor-ew-resize">
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Floating Badges */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/70 backdrop-blur-md text-[11px] font-bold text-white border border-white/10 pointer-events-none">
                  Original
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-emerald-950/80 backdrop-blur-md text-[11px] font-bold text-emerald-300 border border-emerald-500/30 pointer-events-none">
                  Compressed ({item.compressionRatio}% smaller)
                </div>
              </div>
            ) : (
              /* Side-by-Side Dual View */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full max-w-4xl">
                <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                  <span className="text-xs font-bold text-slate-300">
                    Original ({formatBytes(item.originalSize)})
                  </span>
                  <div className="flex-1 w-full flex items-center justify-center overflow-hidden rounded-lg bg-black/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={originalUrl}
                      alt="Original"
                      className="max-h-[45vh] w-auto object-contain rounded"
                    />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-slate-900/60 border border-emerald-500/30">
                  <span className="text-xs font-bold text-emerald-400">
                    Compressed ({formatBytes(item.compressedSize || 0)})
                  </span>
                  <div className="flex-1 w-full flex items-center justify-center overflow-hidden rounded-lg bg-black/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={compressedUrl}
                      alt="Compressed"
                      className="max-h-[45vh] w-auto object-contain rounded"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-[#0d1527]">
            <p className="text-xs text-slate-400 hidden sm:block">
              Drag the center slider left and right to inspect visual clarity.
            </p>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-lg shadow-emerald-500/20 border border-emerald-400/30 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download File</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
