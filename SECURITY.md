# Security Policy & Architecture — ShrinkFox

## Overview

ShrinkFox is a client-side media and document compression web application designed to run entirely inside the user's browser. This document outlines the security controls, threat mitigations, operational limits, privacy guarantees, and responsible disclosure practices implemented in ShrinkFox.

---

## 1. Threat Model & Mitigations

| Threat Vector | Mitigation Strategy |
| :--- | :--- |
| **Malicious / Corrupted Files** | Asynchronous binary magic-byte inspection (checking file signatures for JPEG, PNG, WebP, and PDF) before decoding or parsing. |
| **SVG-based XSS & XML Injection** | SVG input support is completely disabled. Only raster images (`image/jpeg`, `image/png`, `image/webp`) and PDFs (`application/pdf`) are permitted. |
| **Decompression Bombs & Memory Exhaustion** | Strict dimension (`10,000 x 10,000px`) and resolution (`40 Megapixels`) checks before canvas allocation. Canvases are explicitly cleared and garbage collected. |
| **PDF Parser Abuse & Huge PDFs** | File size capped at 50 MB, page count capped at 100 pages. Encrypted/password-protected PDFs are rejected safely without application crash. |
| **Zip Slip / Path Traversal in Archives** | All filenames are sanitized through a strict whitelist filter removing path separators (`/`, `\`), traversal tokens (`..`), null bytes, control characters, and OS-reserved device names before archive compilation. |
| **Infinite Target-Size Compression Loops** | Target size optimization is strictly bounded with a maximum of 12 iterations, a minimum scale floor of 0.04, and a minimum quality floor of 5%. |
| **Resource & Thread Freezing** | Batch uploads are throttled through a concurrency limiter (maximum 2 simultaneous file processing tasks). Total batch size is capped at 10 files. |
| **Object URL / Memory Leaks** | Active Object URLs are explicitly tracked and revoked upon file removal, clear actions, re-compression cycles, and React component unmount. |
| **Third-Party CDN Worker Injection** | The `pdf.worker.min.mjs` worker script is self-hosted locally in the application bundle rather than loaded dynamically from external CDNs. |

---

## 2. Configured Security Boundaries

| Parameter | Limit | Enforcement Point |
| :--- | :--- | :--- |
| **Supported File Types** | JPEG, PNG, WebP, PDF | `src/lib/securityConfig.ts` |
| **Max Image File Size** | 25 MB | `validateFile()` |
| **Max PDF File Size** | 50 MB | `validateFile()` |
| **Min File Size** | 1 Byte (rejection of empty files) | `validateFile()` |
| **Max Batch File Count** | 10 files | `validateBatch()` |
| **Max Image Dimensions** | 10,000 x 10,000 px | `validateImageDimensions()` |
| **Max Image Resolution** | 40,000,000 pixels (40 MP) | `validateImageDimensions()` |
| **Max PDF Pages** | 100 pages | `compressPdf()` |
| **Max Concurrency** | 2 simultaneous tasks | `processBatchWithConcurrency()` |
| **Max Target-Size Iterations** | 12 iterations | `optimizeImageToTargetSize()` |
| **Max Filename Length** | 200 characters | `sanitizeFilename()` |

---

## 3. Privacy & Client-Side Processing Architecture

- **Zero Server Uploads**: Files dropped into ShrinkFox are decoded and processed locally in the user's browser memory using HTML5 Canvas API and WebAssembly (via `pdf-lib` and `pdfjs-dist`).
- **No Network Telemetry**: ShrinkFox does not transmit file contents, metadata, or telemetry to any external endpoint.
- **In-Memory Retention Only**: When the browser tab is closed, refreshed, or the queue is cleared, all temporary file Blobs and Object URLs are destroyed by the browser engine.

---

## 4. HTTP Security Headers

Production deployments include defensive HTTP response headers configured via `next.config.mjs`:

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self' data:; connect-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none';
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), vr=()
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-DNS-Prefetch-Control: on
```

---

## 5. Security Limitations

While ShrinkFox implements defensive boundaries against known client-side vectors, users should note the following operational realities:
1. **Host Environment Trust**: Client-side execution depends on the integrity of the user's browser and operating system. Compromised browser extensions or malware on the host system operate outside the application's boundary.
2. **Browser Memory Constraints**: Devices with constrained RAM (e.g., low-end mobile devices) may experience tab termination by the OS if processing multiple high-resolution assets in quick succession.
3. **Complex PDF Structures**: Highly complex vector PDFs with intricate stream filters may require fallback structural compression if canvas rasterization exceeds browser limits.

---

## 6. Reporting a Security Vulnerability

If you discover a security vulnerability or bypass in ShrinkFox, please disclose it responsibly:

- **Email**: `security@chovexa.dev` (or open a private security advisory via GitHub)
- **Details to Provide**:
  - Description of the vulnerability
  - Proof of concept (PoC) file or steps to reproduce
  - Affected browsers and versions
  - Potential impact assessment

We appreciate responsible disclosure and will work to review and patch confirmed issues promptly.
