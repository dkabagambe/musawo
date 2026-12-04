import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, '../public');

const IMAGE_DIRS = [
  path.join(publicDir, 'assets'),
  path.join(publicDir, 'icons'),
];

const MAX_IMAGE_SIDE = 2400;
const RESIZE_OPTIONS = {
  width: MAX_IMAGE_SIDE,
  height: MAX_IMAGE_SIDE,
  fit: 'inside',
  withoutEnlargement: true,
};

const COMPRESSION_CONFIG = {
  jpeg: { quality: 80, progressive: true, mozjpeg: true },
  png: { compressionLevel: 9 },
  webp: { quality: 80 },
};

async function compressImage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const { width, height } = await sharp(filePath).metadata();
  if (!width || !height) {
    throw new Error(`Could not read image dimensions for ${filePath}`);
  }
  if (Math.max(width, height) <= MAX_IMAGE_SIDE) {
    console.log(`- ${path.basename(filePath)}: within ${MAX_IMAGE_SIDE}px`);
    return;
  }

  const stats = fs.statSync(filePath);
  const originalSize = stats.size;

  let compressed;

  if (ext === '.jpg' || ext === '.jpeg') {
    compressed = sharp(filePath)
      .rotate()
      .resize(RESIZE_OPTIONS)
      .jpeg(COMPRESSION_CONFIG.jpeg)
      .toBuffer();
  } else if (ext === '.png') {
    compressed = sharp(filePath)
      .rotate()
      .resize(RESIZE_OPTIONS)
      .png(COMPRESSION_CONFIG.png)
      .toBuffer();
  } else if (ext === '.webp') {
    compressed = sharp(filePath)
      .rotate()
      .resize(RESIZE_OPTIONS)
      .webp(COMPRESSION_CONFIG.webp)
      .toBuffer();
  } else if (ext === '.gif') {
    // GIFs are complex, only optimize if size is large
    const buffer = fs.readFileSync(filePath);
    if (buffer.length > 1000000) {
      // Only compress if larger than 1MB
      compressed = buffer;
    } else {
      return;
    }
  } else {
    return;
  }

  const compressedBuffer = await compressed;
  const newSize = compressedBuffer.length;
  const percentReduced = ((originalSize - newSize) / originalSize * 100).toFixed(2);

  if (newSize < originalSize) {
    fs.writeFileSync(filePath, compressedBuffer);
    console.log(`✓ ${path.basename(filePath)}: ${(originalSize / 1024).toFixed(2)}KB → ${(newSize / 1024).toFixed(2)}KB (${percentReduced}% reduction)`);
  } else {
    console.log(`- ${path.basename(filePath)}: Already optimized`);
  }
}

async function walkDir(dir) {
  if (!fs.existsSync(dir)) {
    return;
  }

  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      await walkDir(filePath);
    } else {
      const ext = path.extname(file).toLowerCase();
      if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
        await compressImage(filePath);
      }
    }
  }
}

async function main() {
  console.log('🖼️  Starting image compression...\n');

  for (const dir of IMAGE_DIRS) {
    console.log(`📁 Processing ${path.relative(publicDir, dir)}/`);
    await walkDir(dir);
    console.log('');
  }

  console.log('✅ Image compression complete!');
}

main().catch((error) => {
  console.error('Image optimization failed:', error);
  process.exitCode = 1;
});
