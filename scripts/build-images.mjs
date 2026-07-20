// Konwersja pobranych zdjęć pizz (JPG) do WebP dla public/images/pizze.
// Użycie: node scripts/build-images.mjs <katalog-ze-zrodlami>

import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const srcDir = process.argv[2];
if (!srcDir) {
  console.error("Podaj katalog źródłowy z plikami .jpg");
  process.exit(1);
}

const outDir = path.join(import.meta.dirname, "..", "public", "images", "pizze");
await mkdir(outDir, { recursive: true });

const files = (await readdir(srcDir)).filter((f) => f.endsWith(".jpg"));
for (const file of files) {
  const slug = path.basename(file, ".jpg");
  const out = path.join(outDir, `${slug}.webp`);
  await sharp(path.join(srcDir, file))
    .rotate() // respektuj EXIF
    .resize({ width: 1200, height: 900, fit: "cover", position: "attention" })
    // delikatna wspólna gradacja: odrobina ciepła i soczystości,
    // żeby zdjęcia z różnych sesji miały zbliżoną temperaturę barw
    .modulate({ brightness: 1.02, saturation: 1.06 })
    .linear([1.03, 1.0, 0.96], [0, 0, 0])
    .webp({ quality: 78 })
    .toFile(out);
  console.log(`${slug}.webp`);
}
console.log(`Gotowe: ${files.length} plików → ${outDir}`);
