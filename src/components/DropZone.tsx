"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Upload, Lock, Sparkles, Image as ImageIcon, FileText } from "lucide-react";

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesSelected, disabled = false }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const validFiles = Array.from(e.dataTransfer.files).filter((file) => {
        return (
          file.type.startsWith("image/") ||
          file.type === "application/pdf" ||
          file.name.toLowerCase().endsWith(".pdf")
        );
      });
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    }
  }, [disabled, onFilesSelected]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (disabled) return;
      if (e.clipboardData && e.clipboardData.files.length > 0) {
        const pastedFiles = Array.from(e.clipboardData.files).filter((file) =>
          file.type.startsWith("image/") || file.type === "application/pdf"
        );
        if (pastedFiles.length > 0) {
          onFilesSelected(pastedFiles);
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [disabled, onFilesSelected]);

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 border-2 border-dashed ${
          isDragOver
            ? "border-orange-500 bg-orange-50/50 shadow-md ring-4 ring-orange-500/10 scale-[1.005]"
            : "border-[#D6D3CB] hover:border-stone-500 bg-white shadow-[0_2px_12px_-3px_rgba(0,0,0,0.04)] hover:shadow-md"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf"
          className="hidden"
          onChange={handleFileInputChange}
          disabled={disabled}
        />

        <div className="flex flex-col items-center justify-center gap-3.5 max-w-md mx-auto">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform duration-200 ${
              isDragOver
                ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30 scale-110"
                : "bg-orange-50 text-orange-600 border border-orange-200/80 shadow-sm"
            }`}
          >
            <Upload className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <p className="text-base sm:text-lg font-bold text-stone-900">
              Drag &amp; drop your images or PDF files here
            </p>
            <p className="text-xs sm:text-sm text-stone-500">
              or <span className="text-orange-600 font-semibold underline underline-offset-2 hover:text-orange-700">browse files</span> (or press <kbd className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 text-xs border border-stone-200 font-mono font-semibold">Ctrl+V</kbd> to paste)
            </p>
          </div>

          {/* Formats info */}
          <div className="flex items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-stone-400">Supported:</span>
            <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-bold border border-stone-200/60">JPG</span>
            <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-bold border border-stone-200/60">PNG</span>
            <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-bold border border-stone-200/60">WebP</span>
            <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px] font-bold border border-stone-200/60">PDF</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-stone-400 pt-1">
            <Lock className="w-3 h-3 text-emerald-600" />
            <span className="text-stone-500 font-medium">100% In-Browser Compression • Zero Server Uploads</span>
          </div>
        </div>
      </div>
    </div>
  );
};
