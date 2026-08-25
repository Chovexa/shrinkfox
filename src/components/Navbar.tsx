"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ExternalLink } from "lucide-react";

export const Navbar: React.FC = () => {
  return (
    <header className="w-full border-b border-[#EAE8E2] bg-[#FAF9F6]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Name (aligned with left content margin) */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 p-1 rounded-xl bg-orange-50 border border-orange-200/80 flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
            <svg viewBox="0 0 48 48" className="w-7 h-7" fill="none">
              <defs>
                <linearGradient id="foxGradNavbar" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#f97316"/>
                  <stop offset="0.5" stopColor="#ea580c"/>
                  <stop offset="1" stopColor="#c2410c"/>
                </linearGradient>
              </defs>
              <path d="M24 44L12 32L8 10L20 22L24 16L28 22L40 10L36 32L24 44Z" fill="url(#foxGradNavbar)" />
              <path d="M24 38L16 30L20 23L24 28L28 23L32 30L24 38Z" fill="#ffffff" />
              <circle cx="24" cy="33" r="2.5" fill="#1e293b" />
              <path d="M14 16L18 20M34 16L30 20" stroke="#fed7aa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-extrabold text-lg text-stone-900 tracking-tight group-hover:text-orange-600 transition-colors">
              ShrinkFox
            </span>
            <span className="text-xs text-stone-500 font-medium">
              by{" "}
              <a
                href="https://chovexa.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="text-stone-700 hover:text-orange-600 font-semibold underline underline-offset-2"
                onClick={(e) => e.stopPropagation()}
              >
                Chovexa
              </a>
            </span>
          </div>
        </Link>

        {/* Right Info / Links (aligned with right content margin) */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-stone-100/90 border border-stone-200/80 text-stone-600 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>100% In-Browser &amp; Private</span>
          </div>

          <a
            href="https://chovexa.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl text-stone-800 hover:text-stone-950 bg-white hover:bg-stone-100 border border-stone-200 shadow-sm transition-all active:scale-[0.98]"
          >
            <span>Contact Chovexa</span>
            <ExternalLink className="w-3 h-3 text-stone-500" />
          </a>
        </div>
      </div>
    </header>
  );
};
