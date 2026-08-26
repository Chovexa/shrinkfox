# ShrinkFox by Chovexa

> **Fast, Private In-Browser Image & PDF Compressor**  
> Live App: [https://compress.chovexa.dev](https://compress.chovexa.dev)  
> Engineered & Maintained by **[Chovexa](https://chovexa.dev)**

---

## Overview

**ShrinkFox by Chovexa** is a privacy-first, client-side web utility engineered to compress JPG, PNG, WebP, and PDF documents down to exact target file sizes (such as `<50KB`, `<100KB`, or custom thresholds) with **zero server uploads**.

Whether submitting documents to strict government portals, academic application forms, or optimizing web assets, ShrinkFox runs entirely inside the user's browser memory without transmitting a single byte of data across the network.

---

## 🔒 100% Client-Side Privacy Guarantee

- **Zero Server Uploads:** Files are never sent to external servers or cloud storage buckets.
- **In-Memory Processing:** Compression executes strictly in local browser memory via HTML5 Canvas, WebAssembly (WASM), and client-side rendering engines.
- **Instant Memory Purge:** All temporary blobs and buffer pointers are destroyed when you clear your queue or close the browser tab.
- **Zero Telemetry / Tracking:** No user file metrics, image contents, or document metadata are logged or tracked.

---

## ✨ Key Features

- 🎯 **Target File Size Optimization:** Uses an adaptive binary search algorithm to hit strict file size limits (e.g., exactly ≤ 50KB or ≤ 100KB) while preserving maximum visual fidelity.
- 🖼️ **Multi-Format Image Compression:** High-performance quantization and compression for JPG, JPEG, PNG, and WebP files.
- 📄 **In-Browser PDF Compression:** PDF page re-rendering, stream decimation, and canvas rasterization directly in the client.
- ⚡ **Batch Processing & ZIP Download:** Compress multiple images and documents simultaneously and package the optimized outputs into a single ZIP archive.
- 📱 **Mobile & Desktop Responsive:** Warm-minimalist UI crafted with Tailwind CSS and accessible typography.

---

## 🛠️ Technology Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, React 19, TypeScript)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Image Optimization:** `browser-image-compression` + HTML5 Canvas API
- **PDF Engine:** `pdf-lib` + `pdfjs-dist` (client-side WASM & Web Worker)
- **Archive Generation:** `jszip`
- **Icons:** `lucide-react`
- **Structured Data & SEO:** Schema.org JSON-LD (`SoftwareApplication`, `Organization`, `FAQPage`), dynamic sitemap & robots

---

## 🚀 Getting Started Locally

### Prerequisites

- Node.js 18+ or 20+
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/Chovexa/shrinkfox.git
cd shrinkfox

# Install dependencies
npm install

# Start local development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to use ShrinkFox locally.

### Production Build

```bash
npm run build
npm run start
```

---

## 🏢 About Chovexa

ShrinkFox is built and maintained by **[Chovexa](https://chovexa.dev)** — building fast, high-performance web products, bespoke software, and automation utilities.

- **Website:** [https://chovexa.dev](https://chovexa.dev)
- **Product:** [https://compress.chovexa.dev](https://compress.chovexa.dev)

---

## 📄 License

This project is licensed under the MIT License.
