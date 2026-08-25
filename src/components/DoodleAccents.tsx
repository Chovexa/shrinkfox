"use client";

import React from "react";

export const DoodleAccents: React.FC = () => {
  return (
    <div className="hidden xl:block pointer-events-none absolute inset-0 overflow-hidden select-none z-0">
      {/* ===== LEFT FLANK DOODLES ===== */}

      {/* 1. Hand-Drawn Document & Folded Corner Doodle (Top-Left) */}
      <div className="absolute left-4 2xl:left-12 top-28 opacity-25 rotate-[-8deg] animate-float-slow text-stone-800">
        <svg width="68" height="84" viewBox="0 0 68 84" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Paper Outline */}
          <path d="M6 6H46L62 22V78H6V6Z" />
          {/* Folded Corner */}
          <path d="M46 6V22H62" />
          {/* Text lines sketch */}
          <path d="M16 34H52M16 46H48M16 58H36" strokeDasharray="1 1" strokeWidth="2.5" />
        </svg>
      </div>

      {/* 2. Hand-Drawn Squiggly Arrow pointing towards DropZone (Mid-Left) */}
      <div className="absolute left-6 2xl:left-16 top-64 opacity-30 text-stone-700 animate-float-slow-reverse">
        <svg width="120" height="70" viewBox="0 0 120 70" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Squiggly arrow path */}
          <path d="M8 50 C 35 15, 75 60, 110 25" strokeDasharray="4 4" />
          {/* Arrow Head */}
          <path d="M98 22 L112 24 L106 36" />
        </svg>
        <span className="text-[11px] font-mono font-bold text-stone-500 tracking-wider -mt-2 block pl-6 rotate-[-5deg]">
          drop here ➔
        </span>
      </div>

      {/* 3. Hand-Drawn Scissor / Compression Cut Accent (Bottom-Left) */}
      <div className="absolute left-8 2xl:left-16 top-[480px] opacity-20 rotate-[12deg] animate-float-slow text-stone-800">
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="16" cy="18" r="8" />
          <circle cx="16" cy="38" r="8" />
          <path d="M22 22L46 44" />
          <path d="M22 34L46 12" />
        </svg>
      </div>

      {/* ===== RIGHT FLANK DOODLES ===== */}

      {/* 4. Hand-Drawn Folder with Sheet Sticking Out (Top-Right) */}
      <div className="absolute right-6 2xl:right-16 top-28 opacity-25 rotate-[10deg] animate-float-slow-reverse text-stone-800">
        <svg width="74" height="66" viewBox="0 0 74 66" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Back Folder Tab */}
          <path d="M6 18V8C6 6 8 4 10 4H26L34 12H64C66 12 68 14 68 16V22" />
          {/* Paper inside */}
          <path d="M20 8H54V22H20Z" strokeDasharray="3 3" />
          {/* Front Folder Pocket */}
          <path d="M4 22H70L62 60H12L4 22Z" />
          {/* Cute zip/arrow on folder */}
          <path d="M37 32V48M30 41L37 48L44 41" />
        </svg>
      </div>

      {/* 5. Hand-Drawn Sparkles & Reduction Spark (Mid-Right) */}
      <div className="absolute right-8 2xl:right-20 top-72 opacity-30 animate-float-slow text-stone-700">
        <svg width="60" height="60" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {/* Large Sparkle */}
          <path d="M30 6 C30 20, 30 20, 44 30 C30 30, 30 30, 30 54 C30 30, 30 30, 16 30 C30 20, 30 20, 30 6 Z" />
          {/* Small Sparkle */}
          <path d="M48 42 C48 46, 48 46, 52 48 C48 48, 48 48, 48 54 C48 48, 48 48, 44 48 C48 46, 48 46, 48 42 Z" strokeWidth="1.5" />
        </svg>
        <span className="text-[10px] font-mono font-bold text-stone-500 tracking-tight block -mt-1 pl-2 rotate-[6deg]">
          -85% size ✨
        </span>
      </div>

      {/* 6. Hand-Drawn Shrink Box / Arrow Inwards (Bottom-Right) */}
      <div className="absolute right-6 2xl:right-14 top-[480px] opacity-20 rotate-[-12deg] animate-float-slow-reverse text-stone-800">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          {/* Corner brackets */}
          <path d="M6 20V6H20" />
          <path d="M44 6H58V20" />
          <path d="M58 44V58H44" />
          <path d="M20 58H6V44" />
          {/* Inward arrows */}
          <path d="M12 12L24 24M24 16V24H16" />
          <path d="M52 12L40 24M40 16V24H48" />
          <path d="M52 52L40 40M40 48V40H48" />
          <path d="M12 52L24 40M24 48V40H16" />
        </svg>
      </div>
    </div>
  );
};
