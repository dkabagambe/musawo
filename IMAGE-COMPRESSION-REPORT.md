# Image Compression Report

**Latest run:** December 4, 2026

## Results

The static assets were resized to a maximum 2400px side and recompressed with Sharp. Sizes are rounded `du -sh` measurements:

| Directory | Before | After | Approx. saved |
|-----------|--------|-------|---------------|
| `/public/assets/` | 80 MB | 15 MB | 65 MB (about 81%) |
| `/public/icons/` | 112 KB | 112 KB | No measurable change |
| `/public/uploads/` | 1.5 MB | 1.5 MB | Not processed |

Large homepage/course photos saw the largest reductions. For example, `hero-practical-training-1.jpg` went from 3.18 MiB to 236 KiB and is now 2400 × 1600. Representative optimized hero images were visually checked with no obvious quality loss.

## Method

- JPEG: quality 80, progressive, mozjpeg
- PNG: compression level 9
- WebP: quality 80
- Maximum image side: 2400px, preserving aspect ratio
- Scope: `public/assets/` and `public/icons/`; user-uploaded files are excluded
- Images already within 2400px are skipped, so repeated runs do not re-encode or degrade them

The project intentionally keeps Next.js runtime image optimization disabled. This script reduces the static source files instead of exposing a runtime image-optimizer endpoint.

Run the optimizer with:

```bash
npm run images:optimize
```
