// Builds the site's club photos from the originals, keeping one folder per club.
//
//   E:/Golf Clubs/DR-01 - Callaway - Quantum Max - Driver/IMG_0887.JPG … (originals, outside the repo)
//   → public/photos/DR-01 - Callaway - Quantum Max - Driver/DR-01-1.jpg … (web-sized, committed)
//   → lib/photo-folders.json                                             (tag → folder and count, for the site)
//
// Photos are numbered in file-name order, so the first one (the thumbnail) is the
// lowest IMG number. To choose a different thumbnail, put "00-" in front of that
// original's file name. Run with: npm run photos
// To read the originals from somewhere else: set PHOTOS_SRC, e.g. PHOTOS_SRC="D:/Golf Clubs" npm run photos
import { readdir, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Your master photo folder, one sub-folder per club. A full path, so it keeps working if the repo moves.
const SRC = process.env.PHOTOS_SRC || "E:/Golf Clubs";
const OUT = "public/photos";

try {
  await readdir(SRC);
} catch {
  console.error(`Can't find the photo folder "${path.resolve(SRC)}". Set PHOTOS_SRC to where your club folders are.`);
  process.exit(1);
}
const MANIFEST = "lib/photo-folders.json";
const MAX_SIDE = 1200;
const IMAGE = /\.(jpe?g|png|heic|heif|webp)$/i;

// Start from a clean output folder (keeping .gitkeep) so renamed or removed clubs don't linger.
await mkdir(OUT, { recursive: true });
for (const entry of await readdir(OUT)) if (entry !== ".gitkeep") await rm(path.join(OUT, entry), { recursive: true });

const folders = (await readdir(SRC, { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const manifest = {};

for (const folder of folders) {
  const tag = folder.match(/^([A-Z]{2}-\d+)/)?.[1];
  if (!tag) {
    console.warn(`skipped "${folder}": name does not start with a tag like DR-01`);
    continue;
  }
  const files = (await readdir(path.join(SRC, folder)))
    .filter((f) => IMAGE.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  await mkdir(path.join(OUT, folder), { recursive: true });

  for (const [i, f] of files.entries()) {
    await sharp(path.join(SRC, folder, f))
      .rotate() // apply the phone's EXIF orientation
      .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(path.join(OUT, folder, `${tag}-${i + 1}.jpg`));
  }
  if (files.length) manifest[tag] = { folder, count: files.length };
  process.stdout.write(".");
}

await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
const withPhotos = Object.keys(manifest).length;
console.log(`\n\n${withPhotos} clubs with photos, ${folders.length - withPhotos} folders still empty.`);
