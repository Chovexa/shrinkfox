"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";

export const ChovexaPromoBanner: React.FC = () => {
  return (
    <div className="w-full rounded-xl bg-white border border-[#EAE8E2] p-4 sm:p-5 shadow-sm my-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="space-y-0.5">
        <p className="text-xs font-semibold text-stone-900">
          A free tool by Chovexa Studio
        </p>
        <p className="text-xs text-stone-500">
          Need bespoke software, mobile apps, or workflow automation? We build fast, high-performance digital products.
        </p>
      </div>

      <a
        href="https://chovexa.dev"
        target="_blank"
        rel="noopener noreferrer"
        className="flex-shrink-0 inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-900 transition-colors"
      >
        <span>Explore chovexa.dev</span>
        <ArrowUpRight className="w-3.5 h-3.5 text-stone-500" />
      </a>
    </div>
  );
};
