/**
 * Product photography pipeline.
 *
 * Reads original photographs from `product-photography/<handle>/` and writes
 * web-ready, responsive derivatives into `public/products/<handle>/`, then
 * regenerates `src/data/product-images.generated.ts` — the mapping the
 * storefront reads.
 *
 * The originals are only ever read. Nothing in `product-photography/` is
 * written to, moved, renamed or deleted, so the masters stay exactly as
 * supplied.
 *
 * ── Where to put files ──────────────────────────────────────────────────────
 *
 *   product-photography/
 *     almas/
 *       primary.jpg          the packshot — used on cards and carousels
 *       hero.jpg             a wider crop for the featured section (optional)
 *       gallery-1.jpg        extra product-page views (optional, any count)
 *       gallery-2.jpg
 *       lifestyle.jpg        in-context shot (optional)
 *       mobile.jpg           portrait crop, only if different from primary
 *     zulaikha/
 *       ...
 *
 * Folder names must be the nine product handles:
 *   almas, zulaikha, dilkash, fateh, kohsar, karwan, laila-majnu, naqsh,
 *   zarkash
 *
 * Anything whose fragrance cannot be determined from the folder name goes in
 * `product-photography/_unsorted/`. This script never guesses which fragrance
 * such a file belongs to — it lists them and stops short of mapping them.
 *
 * Run with: npm run brand:products
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = resolve(root, "product-photography");
const FLAT_DIR = resolve(root, "Products");
const OUT_DIR = resolve(root, "public/products");
const MAPPING_FILE = resolve(root, "src/data/product-images.generated.ts");

/**
 * The nine, read from the catalogue so the two can never drift. Only blocks
 * carrying a `number:` are fragrances — `fragrances.ts` also exports the three
 * collections, which have handles of their own and no photography.
 */
const CATALOGUE = readFileSync(resolve(root, "src/data/fragrances.ts"), "utf8")
  .split(/\n(?=\s{2,4}\{\s*\n\s*number:)/)
  .flatMap((block) => {
    if (!/^\s*\{\s*\n\s*number:/.test(block)) return [];
    const handle = /\n\s*handle: "([a-z0-9-]+)"/.exec(block)?.[1];
    const name = /\n\s*name: "([^"]+)"/.exec(block)?.[1];
    return handle && name ? [{ handle, name }] : [];
  });

const HANDLES = CATALOGUE.map((entry) => entry.handle);
const NAMES = Object.fromEntries(CATALOGUE.map((entry) => [entry.handle, entry]));

if (HANDLES.length !== 9) {
  console.error(
    `Expected 9 fragrances in src/data/fragrances.ts, found ${HANDLES.length}: ${HANDLES.join(", ")}`,
  );
  process.exit(1);
}

const SOURCE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".avif"]);

/**
 * Widths per slot, chosen from how each slot is actually laid out. A packshot
 * never renders wider than about half the viewport, so 1600 is the ceiling.
 */
const SLOTS = {
  primary: { widths: [400, 700, 1000, 1400], aspect: 4 / 5 },
  hero: { widths: [600, 1000, 1500, 2000], aspect: 4 / 5 },
  mobile: { widths: [400, 700, 1000], aspect: 3 / 4.4 },
  lifestyle: { widths: [600, 1000, 1500], aspect: 16 / 10 },
  collectionThumb: { widths: [300, 500, 800], aspect: 4 / 5 },
  gallery: { widths: [400, 700, 1000, 1400], aspect: 4 / 5 },
};

/**
 * How much of the normalised canvas height the product fills. The same value
 * for all nine, so every bottle lands at the same scale and the grid reads as
 * one shoot rather than nine crops.
 */
const SUBJECT_HEIGHT = 0.73;

/** A pixel this light, in every channel, counts as studio sweep. */
const WHITE_FLOOR = 250;
/** Edge pixels between here and WHITE_FLOOR get partial alpha. */
const WHITE_EDGE = 232;

/**
 * True when the image's border is a near-uniform white sweep — a packshot shot
 * on white, rather than a lifestyle photograph that should keep its ground.
 */
function isStudioWhite(data, width, height, channels) {
  let sampled = 0;
  let white = 0;

  const check = (x, y) => {
    const i = (y * width + x) * channels;
    sampled += 1;
    if (data[i] >= WHITE_FLOOR && data[i + 1] >= WHITE_FLOOR && data[i + 2] >= WHITE_FLOOR) {
      white += 1;
    }
  };

  const step = Math.max(1, Math.floor(width / 120));
  for (let x = 0; x < width; x += step) {
    check(x, 0);
    check(x, height - 1);
  }
  for (let y = 0; y < height; y += step) {
    check(0, y);
    check(width - 1, y);
  }

  return sampled > 0 && white / sampled >= 0.97;
}

/**
 * Lifts a product off a white sweep.
 *
 * Only alpha is written — every pixel of the product keeps the colour it was
 * photographed with, so the glass, the cap and the printed label are unchanged.
 * Edge pixels, which the camera blended against white, get partial alpha and
 * are un-premultiplied so the product does not carry a white halo onto the
 * storefront's tinted grounds.
 */
function keyWhite(data, width, height, channels) {
  const rgba = Buffer.alloc(width * height * 4);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let p = 0; p < width * height; p++) {
    const i = p * channels;
    const o = p * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;

    let alpha;
    if (luma >= WHITE_FLOOR) alpha = 0;
    else if (luma <= WHITE_EDGE) alpha = 255;
    else alpha = Math.round((255 * (WHITE_FLOOR - luma)) / (WHITE_FLOOR - WHITE_EDGE));

    if (alpha > 0 && alpha < 255) {
      // Un-premultiply against the white it was shot on.
      const k = 255 / alpha;
      rgba[o] = Math.max(0, Math.min(255, Math.round(255 - (255 - r) * k)));
      rgba[o + 1] = Math.max(0, Math.min(255, Math.round(255 - (255 - g) * k)));
      rgba[o + 2] = Math.max(0, Math.min(255, Math.round(255 - (255 - b) * k)));
    } else {
      rgba[o] = r;
      rgba[o + 1] = g;
      rgba[o + 2] = b;
    }
    rgba[o + 3] = alpha;

    if (alpha > 8) {
      const x = p % width;
      const y = (p - x) / width;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < 0) return null;
  return { rgba, bounds: { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 } };
}

/**
 * Produces the master a slot's derivatives are cut from.
 *
 * A packshot on white is lifted off its sweep, trimmed to the product and
 * recentred on a transparent canvas of the slot's own shape, with the product
 * at a fixed share of the height. The canvas is sized so the product is never
 * upscaled past what the original actually holds.
 *
 * Isolation is off by default: photographs are used exactly as supplied, on
 * their own background. Pass `--isolate` to key white sweeps to transparency.
 *
 * Anything that is not a white-sweep packshot passes through untouched.
 */
const ISOLATE_WHITE = process.argv.includes("--isolate");

async function buildMaster(sourcePath, slot, handle) {
  const config = SLOTS[slot];
  const { data, info } = await sharp(sourcePath, { failOn: "none" })
    .rotate()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (!ISOLATE_WHITE || !isStudioWhite(data, info.width, info.height, info.channels)) {
    const meta = await sharp(sourcePath, { failOn: "none" }).rotate().metadata();
    return {
      buffer: await sharp(sourcePath, { failOn: "none" }).rotate().toBuffer(),
      width: meta.width,
      height: meta.height,
      hasAlpha: meta.hasAlpha === true,
      cutout: false,
    };
  }

  const keyed = keyWhite(data, info.width, info.height, info.channels);
  if (!keyed) {
    warnings.push(`${handle}/${basename(sourcePath)}: looks blank after keying — left as shot`);
    const meta = await sharp(sourcePath, { failOn: "none" }).rotate().metadata();
    return {
      buffer: await sharp(sourcePath, { failOn: "none" }).rotate().toBuffer(),
      width: meta.width,
      height: meta.height,
      hasAlpha: false,
      cutout: false,
    };
  }

  const subject = await sharp(keyed.rgba, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .extract(keyed.bounds)
    // Encoded, not raw: the composite below needs a real image, and raw pixels
    // carry no dimensions with them.
    .png()
    .toBuffer();

  // Canvas sized from the product's own pixels, so nothing is enlarged.
  const canvasHeight = Math.round(keyed.bounds.height / SUBJECT_HEIGHT);
  const canvasWidth = Math.round(canvasHeight * config.aspect);

  if (keyed.bounds.width > canvasWidth * 0.9) {
    // A wide subject would touch the sides; fall back to fitting by width.
    const byWidth = Math.round(keyed.bounds.width / SUBJECT_HEIGHT);
    return composeMaster(subject, keyed.bounds, byWidth, Math.round(byWidth / config.aspect), handle);
  }

  return composeMaster(subject, keyed.bounds, canvasWidth, canvasHeight, handle);
}

async function composeMaster(subject, bounds, canvasWidth, canvasHeight) {
  const buffer = await sharp({
    create: {
      width: canvasWidth,
      height: canvasHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: subject,
        left: Math.round((canvasWidth - bounds.width) / 2),
        // A touch above centre: a standing object reads better with more room
        // beneath it than above.
        top: Math.round((canvasHeight - bounds.height) * 0.45),
      },
    ])
    .png()
    .toBuffer();

  return { buffer, width: canvasWidth, height: canvasHeight, hasAlpha: true, cutout: true };
}

/** Parses `gallery-2.jpg` into `{ slot: "gallery", index: 2 }`. */
function parseSlot(filename) {
  const stem = basename(filename, extname(filename)).toLowerCase();
  const match = /^([a-z]+(?:thumb)?)(?:[-_](\d+))?$/.exec(stem.replace("collection-thumb", "collectionthumb"));
  if (!match) return null;

  const raw = match[1] === "collectionthumb" ? "collectionThumb" : match[1];
  if (!Object.hasOwn(SLOTS, raw)) return null;
  return { slot: raw, index: match[2] ? Number(match[2]) : 0 };
}

const warnings = [];
const notes = [];

/** Emits one source image at every width, in AVIF, WebP and a raster fallback. */
async function renderVariants(sourcePath, handle, slot, index) {
  const config = SLOTS[slot];
  const master = await buildMaster(sourcePath, slot, handle);

  if (!master.width || !master.height) {
    warnings.push(`${handle}/${basename(sourcePath)}: could not read image dimensions — skipped`);
    return null;
  }

  const masterAspect = master.width / master.height;

  // A cut-out has already been recentred on the slot's own shape, so only a
  // pass-through photograph can be cropped badly by the slot it sits in.
  if (!master.cutout) {
    const drift = Math.abs(masterAspect - config.aspect) / config.aspect;
    if (drift > 0.28) {
      warnings.push(
        `${handle}/${basename(sourcePath)}: source is ${masterAspect.toFixed(2)}:1 but the ` +
          `"${slot}" slot renders ${config.aspect.toFixed(2)}:1 — it will be cropped by ` +
          `${Math.round(drift * 100)}%. Supply a crop closer to the slot's shape, or set ` +
          `objectPosition for this fragrance in src/data/product-images.ts.`,
      );
    }
  }

  const suffix = index > 0 ? `-${index}` : "";
  const outDir = join(OUT_DIR, handle);
  mkdirSync(outDir, { recursive: true });

  const widths = config.widths.filter((width) => width <= master.width);
  if (widths.length === 0) widths.push(master.width);
  if (master.width < config.widths.at(-1)) {
    notes.push(
      `${handle}/${basename(sourcePath)}: the product is ${master.width}px across ` +
        `— this slot renders up to ${config.widths.at(-1)}px, so it will look soft ` +
        `on large or high-density screens. Re-export the original larger to fix.`,
    );
  }

  const built = { avif: [], webp: [], fallback: [] };
  let intrinsic = null;

  for (const width of widths) {
    const height = Math.round(width / masterAspect);
    const base = `${slot}${suffix}-${width}`;
    const pipeline = () =>
      sharp(master.buffer, { failOn: "none" }).resize({ width, withoutEnlargement: true });

    const avif = await pipeline().avif({ quality: 64, effort: 5 }).toBuffer();
    writeFileSync(join(outDir, `${base}.avif`), avif);
    built.avif.push(`/products/${handle}/${base}.avif ${width}w`);

    const webp = await pipeline().webp({ quality: 84, effort: 5, alphaQuality: 92 }).toBuffer();
    writeFileSync(join(outDir, `${base}.webp`), webp);
    built.webp.push(`/products/${handle}/${base}.webp ${width}w`);

    // JPEG cannot carry the transparency an isolated product needs.
    const fallbackExt = master.hasAlpha ? "png" : "jpg";
    const fallback = master.hasAlpha
      ? await pipeline().png({ compressionLevel: 9, palette: true, quality: 92 }).toBuffer()
      : await pipeline().jpeg({ quality: 86, mozjpeg: true }).toBuffer();
    writeFileSync(join(outDir, `${base}.${fallbackExt}`), fallback);
    built.fallback.push(`/products/${handle}/${base}.${fallbackExt} ${width}w`);

    intrinsic = { width, height, src: `/products/${handle}/${base}.${fallbackExt}` };
  }

  if (master.cutout) {
    console.log(
      `    isolated from white · ${master.width}x${master.height} canvas · ` +
        `${widths.length} width${widths.length === 1 ? "" : "s"}`,
    );
  }

  return {
    slot,
    index,
    asset: {
      src: intrinsic.src,
      srcset: built.fallback.join(", "),
      avif: built.avif.join(", "),
      webp: built.webp.join(", "),
      width: intrinsic.width,
      height: intrinsic.height,
      alt: altFor(handle, slot, index),
    },
  };
}

/**
 * A factual default. It names the product, which is true of a packshot; it
 * does not describe a scene nobody has reviewed. Refine these by hand in
 * `src/data/product-images.ts` once the photographs have been looked at.
 */
function altFor(handle, slot, index) {
  const entry = NAMES[handle];
  const name = entry ? entry.name : handle;

  if (slot === "lifestyle") return `${name} by Bin Shabbir, in use`;
  if (slot === "gallery" && index > 0) return `${name} by Bin Shabbir, view ${index + 1}`;
  return `${name} by Bin Shabbir`;
}

function listImages(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => SOURCE_EXTENSIONS.has(extname(name).toLowerCase()))
    .filter((name) => statSync(join(dir, name)).isFile())
    .sort();
}

function serialize(mapping) {
  const lines = [
    "/**",
    " * GENERATED FILE — do not edit.",
    " *",
    " * Written by `npm run brand:products` from the originals in",
    " * `product-photography/`. Re-run that command after adding or replacing a",
    " * photograph; hand edits here are overwritten.",
    " *",
    " * Alt text starts as a factual default (the product's name). Refine it in",
    " * `src/data/product-images.ts`, which is merged over this file and is not",
    " * regenerated.",
    " */",
    "",
    'import type { FragranceAssets } from "./fragrance-assets";',
    "",
    "export const GENERATED_PRODUCT_IMAGES: Record<string, Partial<FragranceAssets>> = {",
  ];

  for (const handle of Object.keys(mapping).sort()) {
    const slots = mapping[handle];
    lines.push(`  ${JSON.stringify(handle)}: {`);
    for (const [slot, value] of Object.entries(slots)) {
      lines.push(`    ${slot}: ${JSON.stringify(value, null, 6).replace(/\n/g, "\n    ")},`);
    }
    lines.push("  },");
  }

  lines.push("};", "");
  return lines.join("\n");
}

// ── Run ─────────────────────────────────────────────────────────────────────

if (!existsSync(SOURCE_DIR)) {
  mkdirSync(SOURCE_DIR, { recursive: true });
  console.log(`Created ${SOURCE_DIR}. Drop photography in there and run this again.`);
}

const unsorted = listImages(join(SOURCE_DIR, "_unsorted"));
const mapping = {};
let rendered = 0;

/** "Laila Majnu.jpg" → "laila-majnu". */
function slugify(filename) {
  return basename(filename, extname(filename))
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * A flat folder where each filename is a product name, which is how the
 * photographs were delivered. Every file becomes that product's `primary`.
 * A filename that is not one of the nine is reported, never guessed at.
 */
function collectFlat(dir) {
  const found = new Map();
  for (const file of listImages(dir)) {
    const handle = slugify(file);
    if (!HANDLES.includes(handle)) {
      warnings.push(
        `${basename(dir)}/${file}: "${handle}" is not one of the nine handles, so it was ` +
          `ignored. Rename it to a product name, or move it to product-photography/<handle>/.`,
      );
      continue;
    }
    if (found.has(handle)) {
      warnings.push(`${basename(dir)}/: two files resolve to "${handle}" — the later one wins`);
    }
    found.set(handle, { path: join(dir, file), file, slot: "primary", index: 0 });
  }
  return found;
}

/** Every source for a handle: the flat drop first, the per-handle folder after. */
const sources = new Map(HANDLES.map((handle) => [handle, []]));

for (const [handle, entry] of collectFlat(FLAT_DIR)) {
  sources.get(handle).push({ ...entry, from: basename(FLAT_DIR) });
}

for (const handle of HANDLES) {
  const dir = join(SOURCE_DIR, handle);
  for (const file of listImages(dir)) {
    const parsed = parseSlot(file);
    if (!parsed) {
      warnings.push(
        `product-photography/${handle}/${file}: filename does not name a slot. Rename it to ` +
          `one of primary, hero, mobile, lifestyle, collection-thumb, gallery-1, gallery-2…`,
      );
      continue;
    }
    sources
      .get(handle)
      .push({ path: join(dir, file), file, slot: parsed.slot, index: parsed.index, from: "product-photography" });
  }
}

for (const handle of HANDLES) {
  const entries = sources.get(handle);
  if (entries.length === 0) continue;

  console.log(`\n${handle}`);
  const slots = {};

  for (const entry of entries) {
    const result = await renderVariants(entry.path, handle, entry.slot, entry.index);
    if (!result) continue;

    if (entry.slot === "gallery") {
      slots.gallery = [...(slots.gallery ?? []), result.asset];
    } else {
      if (slots[entry.slot]) {
        warnings.push(`${handle}: two files map to the "${entry.slot}" slot — the later one wins`);
      }
      slots[entry.slot] = result.asset;
    }

    rendered += 1;
    console.log(
      `  ${entry.file.padEnd(22)} → ${entry.slot}${entry.index ? ` [${entry.index}]` : ""}` +
        `   (${entry.from})`,
    );
  }

  if (Object.keys(slots).length > 0) mapping[handle] = slots;
}

// Folders that are not one of the nine.
for (const entry of existsSync(SOURCE_DIR) ? readdirSync(SOURCE_DIR) : []) {
  const full = join(SOURCE_DIR, entry);
  if (!statSync(full).isDirectory()) continue;
  if (entry === "_unsorted" || HANDLES.includes(entry)) continue;
  if (listImages(full).length === 0) continue;
  warnings.push(
    `product-photography/${entry}/ is not one of the nine handles, so its images were ignored. ` +
      `Rename the folder to a handle, or move the files to _unsorted/.`,
  );
}

mkdirSync(dirname(MAPPING_FILE), { recursive: true });
writeFileSync(MAPPING_FILE, serialize(mapping));

console.log(
  `\n${rendered} source image${rendered === 1 ? "" : "s"} rendered for ` +
    `${Object.keys(mapping).length} of ${HANDLES.length} fragrances.`,
);
console.log(`Mapping written to ${MAPPING_FILE.replace(root, ".")}`);

const missing = HANDLES.filter((handle) => !mapping[handle]);
if (missing.length > 0) {
  console.log(
    `\nStill without photography (the drawn composition stands in):\n  ${missing.join(", ")}`,
  );
}

if (unsorted.length > 0) {
  console.log(
    `\n${unsorted.length} file${unsorted.length === 1 ? "" : "s"} in _unsorted/ — ` +
      `NOT mapped, because which fragrance they belong to cannot be read from the filename:`,
  );
  for (const file of unsorted) console.log(`  ${file}`);
  console.log("  Move each into product-photography/<handle>/ and name it for its slot.");
}

if (notes.length > 0) {
  console.log("\nNotes:");
  for (const note of notes) console.log(`  · ${note}`);
}

if (warnings.length > 0) {
  console.log("\nNeeds attention:");
  for (const warning of warnings) console.log(`  ! ${warning}`);
}
