import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShrinkFox — 100% In-Browser Image & PDF Compressor",
  description:
    "Compress images (JPG, PNG, WebP) and PDF documents under 50KB, 100KB, or custom sizes directly in your browser. Fast, private, and zero server uploads.",
  keywords: [
    "compress image to 50kb",
    "compress image to 100kb",
    "pdf compressor under 100kb",
    "shrink image size",
    "reduce pdf size online",
    "client side image compressor",
    "chovexa studio",
    "shrinkfox",
  ],
  authors: [{ name: "Chovexa", url: "https://chovexa.dev" }],
  openGraph: {
    title: "ShrinkFox — Zero Server Upload Image & PDF Compressor",
    description:
      "Compress JPG, PNG, WebP & PDF to exact size requirements (<50KB, <100KB). 100% Client-Side & Private.",
    type: "website",
    siteName: "ShrinkFox by Chovexa",
  },
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#FAF9F6] text-stone-900 antialiased min-h-screen selection:bg-stone-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
