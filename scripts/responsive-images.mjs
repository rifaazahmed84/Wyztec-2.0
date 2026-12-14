// Derivatives only: source images and product records are never modified.
import { readdir, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve('client/public');
const directory = path.join(root, 'images/products');
const output = path.join(root, 'images/responsive');
await mkdir(output, { recursive: true });
const manifest = {};
let originalBytes = 0, smallBytes = 0;
for (const name of (await readdir(directory, { recursive: true })).sort()) {
  if (!/\.(webp|png|jpe?g)$/i.test(name)) continue;
  const source = await readFile(path.join(directory, name));
  const meta = await sharp(source).metadata();
  if (!meta.width || !meta.height || meta.pages > 1) continue;
  const hash = createHash('sha256').update(source).digest('hex').slice(0, 16);
  const variants = [];
  for (const width of [...new Set([Math.min(400, meta.width), Math.min(800, meta.width)])]) {
    const target = `${hash}-${width}.webp`;
    const buffer = await sharp(source).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    await writeFile(path.join(output, target), buffer);
    variants.push({ src: `/images/responsive/${target}`, width });
    if (width === Math.min(400, meta.width)) smallBytes += buffer.length;
  }
  originalBytes += source.length;
  if (!variants.some(v => v.width === meta.width)) variants.push({ src: '/images/products/' + name.replaceAll('\\', '/'), width: meta.width });
  manifest['/images/products/' + name.replaceAll('\\', '/')] = variants;
}
await writeFile('client/src/data/responsive-images.json', JSON.stringify(manifest, null, 2) + '\n');
await mkdir('.qa/seo', { recursive: true });
await writeFile('.qa/seo/images.json', JSON.stringify({ images: Object.keys(manifest).length, originalBytes, smallBytes }, null, 2));
console.log(`Generated responsive derivatives for ${Object.keys(manifest).length} images; sources unchanged.`);
