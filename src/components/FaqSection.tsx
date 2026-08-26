"use client";

import React from "react";
import {
  HelpCircle,
  ShieldCheck,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Lock,
} from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
  icon: React.ElementType;
}

const FAQS: FaqItem[] = [
  {
    question: "What is ShrinkFox?",
    answer:
      "ShrinkFox is a free, privacy-first web utility engineered by Chovexa that compresses images and PDFs directly inside your browser.",
    icon: HelpCircle,
  },
  {
    question: "Who built ShrinkFox?",
    answer:
      "ShrinkFox was developed and is maintained by Chovexa as a zero-telemetry client-side tool.",
    icon: Cpu,
  },
  {
    question: "How does client-side compression work on ShrinkFox?",
    answer:
      "All compression runs locally in your device memory using HTML5 Canvas, WebAssembly (WASM), and client-side binary quantization. Your files are processed entirely in-browser without any remote server uploads or data retention.",
    icon: ShieldCheck,
  },
  {
    question: "Is ShrinkFox free to use?",
    answer:
      "Yes, completely free with no file limits, subscriptions, or watermarks.",
    icon: Sparkles,
  },
];

export const FaqSection: React.FC = () => {
  return (
    <section
      aria-labelledby="faq-heading"
      className="mt-16 pt-12 border-t border-[#EAE8E2] space-y-10"
    >
      {/* Section Header */}
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-orange-50 border border-orange-200/80 text-orange-700 text-xs font-semibold mb-2">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Knowledge &amp; FAQ</span>
        </div>
        <h2
          id="faq-heading"
          className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight"
        >
          Frequently Asked Questions &amp; Architecture
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Learn how ShrinkFox by Chovexa delivers high-performance, private media compression directly in your browser.
        </p>
      </div>

      {/* 2x2 FAQ Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FAQS.map((faq, idx) => {
          const Icon = faq.icon;
          return (
            <article
              key={idx}
              className="p-5 rounded-2xl bg-white border border-[#EAE8E2] shadow-sm space-y-2.5 hover:border-orange-200 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-stone-900">
                  {faq.question}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pl-9">
                {faq.answer}
              </p>
            </article>
          );
        })}
      </div>

      {/* Entity & Technology Anchoring Card */}
      <div className="rounded-2xl bg-stone-900 text-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-orange-400 text-xs font-bold uppercase tracking-wider">
              Engineering Overview
            </span>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              ShrinkFox by Chovexa
            </h3>
            <p className="text-stone-300 text-xs sm:text-sm max-w-xl">
              Engineered by Chovexa to eliminate file size barriers for portal uploads, email attachments, and web publishing with zero privacy tradeoffs.
            </p>
          </div>

          <a
            href="https://chovexa.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition-all shadow-md active:scale-95 flex-shrink-0"
          >
            <span>Visit Chovexa</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-stone-800 text-xs text-stone-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Target Size Binary Search</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>Zero Network Uploads / Telemetry</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>JPG, PNG, WebP &amp; PDF Supported</span>
          </div>
        </div>
      </div>
    </section>
  );
};
