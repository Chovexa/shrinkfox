"use client";

import React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#EAE8E2] bg-[#FAF9F6] text-stone-500 text-xs py-8 mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-stone-400" />
          <span>100% In-Browser Compression • Zero Server Uploads</span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <Link href="/terms-and-privacy" className="hover:text-stone-900 transition-colors">
            Privacy Guarantee
          </Link>
          <span className="text-stone-300">•</span>
          <a
            href="https://chovexa.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="text-stone-700 hover:text-stone-950 font-medium underline underline-offset-2"
          >
            Built by Chovexa
          </a>
        </div>
      </div>
    </footer>
  );
};
