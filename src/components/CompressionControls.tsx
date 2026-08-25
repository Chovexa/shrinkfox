"use client";

import React from "react";
import { CompressionSettings, OutputFormat } from "@/types";
import { Check, Target } from "lucide-react";

interface CompressionControlsProps {
  settings: CompressionSettings;
  onChange: (newSettings: CompressionSettings) => void;
  disabled?: boolean;
}

const PRESET_OPTIONS = [
  { label: "< 50 KB", mode: "target-size" as const, targetKB: 50, desc: "Passport & Govt forms" },
  { label: "< 100 KB", mode: "target-size" as const, targetKB: 100, desc: "College & Job portals" },
  { label: "< 200 KB", mode: "target-size" as const, targetKB: 200, desc: "Certificates & Docs" },
  { label: "< 500 KB", mode: "target-size" as const, targetKB: 500, desc: "Web & Email uploads" },
  { label: "Custom %", mode: "manual" as const, targetKB: 0, desc: "Manual quality slider" },
];

export const CompressionControls: React.FC<CompressionControlsProps> = ({
  settings,
  onChange,
  disabled = false,
}) => {
  const isManual = settings.mode === "manual";

  const handleSelectPreset = (option: typeof PRESET_OPTIONS[number]) => {
    if (option.mode === "manual") {
      onChange({
        ...settings,
        mode: "manual",
      });
    } else {
      onChange({
        ...settings,
        mode: "target-size",
        targetSizeKB: option.targetKB,
      });
    }
  };

  const handleQualitySlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...settings,
      quality: parseInt(e.target.value, 10),
    });
  };

  const handleFormatChange = (outputFormat: OutputFormat) => {
    onChange({
      ...settings,
      outputFormat,
    });
  };

  return (
    <div className="w-full bg-white border border-[#EAE8E2] rounded-2xl p-5 shadow-sm space-y-4">
      {/* Top: Preset Header */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-orange-600" />
            <span>Target Size Preset</span>
          </label>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200/80">
            {settings.mode === "target-size" ? `Strict ≤ ${settings.targetSizeKB} KB` : "Manual Quality"}
          </span>
        </div>

        {/* Preset Buttons: 2-column grid in side column */}
        <div className="grid grid-cols-2 gap-2">
          {PRESET_OPTIONS.slice(0, 4).map((opt) => {
            const isSelected =
              settings.mode === "target-size" && settings.targetSizeKB === opt.targetKB;

            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleSelectPreset(opt)}
                disabled={disabled}
                className={`group flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] ${
                  isSelected
                    ? "bg-[#18181B] text-white border-[#18181B] shadow-sm ring-2 ring-orange-500/20"
                    : "bg-[#FAF9F6] border-[#EAE8E2] text-stone-700 hover:border-stone-400 hover:bg-stone-100/80"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-xs font-extrabold ${isSelected ? "text-white" : "text-stone-900"}`}>
                    {opt.label}
                  </span>
                  {isSelected ? (
                    <span className="w-4 h-4 rounded-full bg-orange-500 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-300 group-hover:bg-orange-400" />
                  )}
                </div>
                <span className={`text-[10px] font-medium mt-1 leading-tight ${isSelected ? "text-stone-300" : "text-stone-500"}`}>
                  {opt.desc}
                </span>
              </button>
            );
          })}

          {/* 5th option: Custom % (spans full 2 columns) */}
          <button
            type="button"
            onClick={() => handleSelectPreset(PRESET_OPTIONS[4])}
            disabled={disabled}
            className={`col-span-2 group flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] ${
              isManual
                ? "bg-[#18181B] text-white border-[#18181B] shadow-sm ring-2 ring-orange-500/20"
                : "bg-[#FAF9F6] border-[#EAE8E2] text-stone-700 hover:border-stone-400 hover:bg-stone-100/80"
            }`}
          >
            <div>
              <span className={`text-xs font-extrabold ${isManual ? "text-white" : "text-stone-900"}`}>
                Custom Quality Slider
              </span>
              <p className={`text-[10px] font-medium ${isManual ? "text-stone-300" : "text-stone-500"}`}>
                Manually control quality percentage &amp; scaling
              </p>
            </div>
            {isManual ? (
              <span className="w-4 h-4 rounded-full bg-orange-500 text-white flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-stone-300 group-hover:bg-orange-400" />
            )}
          </button>
        </div>
      </div>

      {/* If Manual Quality is Selected: Show clean slider */}
      {isManual && (
        <div className="pt-3 border-t border-[#EAE8E2] space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
            <span>Quality Level: <strong className="text-orange-600 font-bold">{settings.quality}%</strong></span>
            <span className="text-[11px] text-stone-400">10% – 98%</span>
          </div>
          <input
            type="range"
            min="5"
            max="98"
            value={settings.quality}
            onChange={handleQualitySlider}
            disabled={disabled}
            className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
          />
        </div>
      )}

      {/* Output Format Options */}
      <div className="pt-3 border-t border-[#EAE8E2] space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
          Output Format
        </span>
        <div className="grid grid-cols-4 gap-1.5 bg-stone-100 p-1 rounded-xl border border-stone-200/80">
          {[
            { label: "Auto", value: "original" as OutputFormat },
            { label: "JPG", value: "image/jpeg" as OutputFormat },
            { label: "PNG", value: "image/png" as OutputFormat },
            { label: "WebP", value: "image/webp" as OutputFormat },
          ].map((fmt) => (
            <button
              key={fmt.value}
              type="button"
              onClick={() => handleFormatChange(fmt.value)}
              disabled={disabled}
              className={`py-1.5 rounded-lg text-xs font-bold transition-all text-center ${
                settings.outputFormat === fmt.value
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              {fmt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
