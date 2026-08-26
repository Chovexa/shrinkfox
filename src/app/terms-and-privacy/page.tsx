import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Lock, Cpu, EyeOff, ServerOff } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy & Terms — ShrinkFox by Chovexa",
  description:
    "Learn how ShrinkFox by Chovexa processes all files 100% in your browser with zero server uploads and complete privacy.",
  alternates: {
    canonical: "https://compress.chovexa.dev/terms-and-privacy",
  },
  openGraph: {
    title: "Privacy & Terms — ShrinkFox by Chovexa",
    description:
      "Learn how ShrinkFox by Chovexa processes all files 100% in your browser with zero server uploads and complete privacy.",
    url: "https://compress.chovexa.dev/terms-and-privacy",
    siteName: "ShrinkFox by Chovexa",
    type: "website",
  },
};

export default function TermsAndPrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-950 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Compressor</span>
        </Link>

        <header className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-stone-700 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>100% Client-Side Privacy Guarantee</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
            Privacy Policy &amp; Terms
          </h1>
          <p className="text-xs text-stone-500">
            Last updated: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </header>

        {/* Core Privacy Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-white border border-[#EAE8E2] shadow-sm space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
              <ServerOff className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">Zero Server Uploads</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Your images, documents, and PDFs never travel across the network. All compression executes strictly in your local browser memory.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#EAE8E2] shadow-sm space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">Browser Canvas &amp; WASM</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              We utilize HTML5 Canvas API and WebAssembly directly on your device CPU for instant, zero-latency local processing.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#EAE8E2] shadow-sm space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
              <EyeOff className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">No Data Retention</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              When you close your browser tab or clear the queue, all temporary in-memory blobs are immediately destroyed.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#EAE8E2] shadow-sm space-y-1.5">
            <div className="w-7 h-7 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">Confidential Document Safe</h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Government IDs, passports, academic marksheets, and signatures are safe to compress because no third party ever touches your data.
            </p>
          </div>
        </div>

        <section className="text-xs text-stone-600 space-y-3 pt-2">
          <h2 className="text-sm font-bold text-stone-900">Usage Terms</h2>
          <p>
            ShrinkFox is a free client-side utility provided by Chovexa Studio for personal, educational, and commercial file optimization.
          </p>
          <p>
            Need custom software, web tools, or digital automations? Learn more at{" "}
            <a
              href="https://chovexa.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-900 font-semibold underline"
            >
              chovexa.dev
            </a>
            .
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
