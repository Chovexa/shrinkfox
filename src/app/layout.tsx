import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://compress.chovexa.dev"),
  title: "ShrinkFox by Chovexa — Fast, Private In-Browser Image & PDF Compressor",
  description:
    "ShrinkFox by Chovexa is a 100% private, client-side web utility to compress JPG, PNG, WebP, and PDF documents to exact target file sizes with zero server uploads.",
  keywords: [
    "ShrinkFox",
    "ShrinkFox by Chovexa",
    "Chovexa",
    "image compressor",
    "pdf compressor",
    "client side compression",
    "target size compressor",
    "browser media optimizer",
    "compress image to 50kb",
    "compress image to 100kb",
    "pdf compressor under 100kb",
    "shrink image size",
    "reduce pdf size online",
  ],
  authors: [{ name: "Chovexa", url: "https://chovexa.dev" }],
  creator: "Chovexa",
  publisher: "Chovexa",
  alternates: {
    canonical: "https://compress.chovexa.dev",
  },
  openGraph: {
    title: "ShrinkFox by Chovexa — Fast, Private In-Browser Image & PDF Compressor",
    description:
      "ShrinkFox by Chovexa is a 100% private, client-side web utility to compress JPG, PNG, WebP, and PDF documents to exact target file sizes with zero server uploads.",
    url: "https://compress.chovexa.dev",
    siteName: "ShrinkFox by Chovexa",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ShrinkFox by Chovexa — Fast, Private In-Browser Image & PDF Compressor",
    description:
      "ShrinkFox by Chovexa is a 100% private, client-side web utility to compress JPG, PNG, WebP, and PDF documents to exact target file sizes with zero server uploads.",
    creator: "@chovexa",
  },
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.svg",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://chovexa.dev/#organization",
      name: "Chovexa",
      url: "https://chovexa.dev",
      logo: "https://compress.chovexa.dev/logo.svg",
      sameAs: ["https://chovexa.dev"],
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://compress.chovexa.dev/#software",
      name: "ShrinkFox",
      alternateName: "ShrinkFox by Chovexa",
      applicationCategory: "MultimediaApplication",
      operatingSystem: "All",
      url: "https://compress.chovexa.dev",
      description:
        "ShrinkFox by Chovexa is a 100% private, client-side web utility to compress JPG, PNG, WebP, and PDF documents to exact target file sizes with zero server uploads.",
      offers: {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
      },
      author: {
        "@type": "Organization",
        "@id": "https://chovexa.dev/#organization",
      },
      creator: {
        "@type": "Organization",
        "@id": "https://chovexa.dev/#organization",
      },
      publisher: {
        "@type": "Organization",
        "@id": "https://chovexa.dev/#organization",
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://compress.chovexa.dev/#website",
      url: "https://compress.chovexa.dev",
      name: "ShrinkFox by Chovexa",
      publisher: {
        "@type": "Organization",
        "@id": "https://chovexa.dev/#organization",
      },
    },
    {
      "@type": "FAQPage",
      "@id": "https://compress.chovexa.dev/#faq",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is ShrinkFox?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ShrinkFox is a free, privacy-first web utility engineered by Chovexa that compresses images and PDFs directly inside your browser.",
          },
        },
        {
          "@type": "Question",
          name: "Who built ShrinkFox?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "ShrinkFox was developed and is maintained by Chovexa as a zero-telemetry client-side tool.",
          },
        },
        {
          "@type": "Question",
          name: "How does client-side compression work on ShrinkFox?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "All compression runs locally in your device memory using HTML5 Canvas, WebAssembly (WASM), and client-side binary quantization. Your files are processed entirely in-browser without any remote server uploads or data retention.",
          },
        },
        {
          "@type": "Question",
          name: "Is ShrinkFox free to use?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, completely free with no file limits, subscriptions, or watermarks.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#FAF9F6] text-stone-900 antialiased min-h-screen selection:bg-stone-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
