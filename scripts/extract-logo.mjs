/**
 * Extracts official brand artwork from the supplied Illustrator PDF and writes
 * web-ready assets into `public/brand/`.
 *
 * `Logo/Bin Shabbir Logotype.pdf` is a one-page logo sheet. It holds:
 *   - the primary logotype (Arabic calligraphy medallion + "BIN SHABBIR"
 *     wordmark) as vector paths, deep forest green on white, near the top;
 *   - a colour-code row whose printed hex labels do NOT match their own
 *     swatches, so the Master Brand Document is the authority for colour;
 *   - lock-up examples over dark grounds;
 *   - a 5400x3086 emerald silk photograph used as a backdrop.
 *
 * The logotype comes out as SVG (crisp at any size, recolourable); every raster
 * is then rendered from that cleaned SVG so the sheet's 5%-opacity watermark
 * never reaches the storefront.
 *
 * Run with: npm run brand:logo
 */

import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";

import * as mupdf from "mupdf";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_PDF = resolve(root, "Logo/Bin Shabbir Logotype.pdf");
const OUT_DIR = resolve(root, "public/brand");

const PDF_DPI = 72;

/**
 * Rasterises the whole page at a scale factor. `toPixmap` always covers the
 * page's own bounds, so regions are cropped afterwards rather than by passing a
 * translated matrix.
 */
function renderPage(page, scale) {
  const pix = page.toPixmap(
    mupdf.Matrix.scale(scale, scale),
    mupdf.ColorSpace.DeviceRGB,
    false,
    true,
  );
  return {
    data: Buffer.from(pix.getPixels()),
    width: pix.getWidth(),
    height: pix.getHeight(),
    channels: pix.getNumberOfComponents(),
    scale,
  };
}

/** Crops a rendered page to a box given in PDF points. */
function cropRegion(image, box) {
  const left = Math.max(0, Math.round(box.x * image.scale));
  const top = Math.max(0, Math.round(box.y * image.scale));
  const width = Math.min(image.width - left, Math.round(box.width * image.scale));
  const height = Math.min(image.height - top, Math.round(box.height * image.scale));
  const stride = width * image.channels;
  const out = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y++) {
    const from = ((top + y) * image.width + left) * image.channels;
    image.data.copy(out, y * stride, from, from + stride);
  }

  return { data: out, width, height, channels: image.channels };
}

/**
 * Bounds of the primary logotype on the sheet, in PDF points, found by scanning
 * the top of the page for non-white ink. Recomputed on every run so a redrawn
 * sheet still lands correctly.
 */
function findLogotypeBounds(page, { scale = 4, searchBelow = 190, white = 240 } = {}) {
  const image = renderPage(page, scale);
  const { data, width, channels } = image;
  const limit = Math.floor(searchBelow * scale);

  let minX = width;
  let minY = Infinity;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < limit; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      if (data[i] > white && data[i + 1] > white && data[i + 2] > white) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX < 0) throw new Error("No logotype ink found in the top of the sheet");

  const pad = 2;
  return {
    x: minX / scale - pad,
    y: minY / scale - pad,
    width: (maxX - minX) / scale + pad * 2,
    height: (maxY - minY) / scale + pad * 2,
  };
}

/**
 * Splits the lock-up into its two parts. The calligraphy medallion sits to the
 * left of the wordmark with a clear vertical gutter between them; we cut at the
 * widest run of empty columns inside the mark.
 */
function findMarkBounds(page, box, { scale = 8, white = 240 } = {}) {
  const { data, width, height, channels } = cropRegion(renderPage(page, scale), box);

  const inked = new Array(width).fill(false);
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      const i = (y * width + x) * channels;
      if (data[i] <= white || data[i + 1] <= white || data[i + 2] <= white) {
        inked[x] = true;
        break;
      }
    }
  }

  let best = null;
  let runStart = -1;
  for (let x = 0; x <= width; x++) {
    if (x < width && !inked[x]) {
      if (runStart < 0) runStart = x;
    } else if (runStart >= 0) {
      const length = x - runStart;
      if (runStart > 0 && x < width && (!best || length > best.length)) {
        best = { start: runStart, end: x, length };
      }
      runStart = -1;
    }
  }

  if (!best) return null;

  return {
    x: box.x,
    y: box.y,
    width: (best.start + best.end) / 2 / scale,
    height: box.height,
  };
}

/** Exports a region of the page as SVG, with text converted to outlines. */
function exportRegionSvg(page, box) {
  const buffer = new mupdf.Buffer();
  const writer = new mupdf.DocumentWriter(buffer, "svg", "text=path");
  const device = writer.beginPage([0, 0, box.width, box.height]);
  page.run(device, mupdf.Matrix.translate(-box.x, -box.y));
  writer.endPage();
  writer.close();
  return Buffer.from(buffer.asUint8Array());
}

/** Removes a `<g>` element and everything inside it, respecting nesting. */
function removeGroupAt(svg, openTagStart) {
  const openTagEnd = svg.indexOf(">", openTagStart);
  if (openTagEnd < 0) return svg;

  let depth = 1;
  let cursor = openTagEnd + 1;

  while (depth > 0 && cursor < svg.length) {
    const nextOpen = svg.indexOf("<g", cursor);
    const nextClose = svg.indexOf("</g>", cursor);
    if (nextClose < 0) return svg;

    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth += 1;
      cursor = nextOpen + 2;
    } else {
      depth -= 1;
      cursor = nextClose + 4;
    }
  }

  return svg.slice(0, openTagStart) + svg.slice(cursor);
}

/**
 * Cleans an exported SVG down to the mark itself.
 *
 * Two kinds of noise come with the crop: the silk photograph, which sits
 * outside the logotype but is still emitted as tiled base64 `<image>` elements,
 * and a 5%-opacity watermark of the calligraphy running across the sheet.
 */
function cleanSvg(svg) {
  let text = svg
    .toString("utf8")
    .replace(/<image\b[^>]*\/>/g, "")
    .replace(/<image\b[^>]*>[\s\S]*?<\/image>/g, "");

  const faint = /<g\b[^>]*\bopacity="([^"]+)"[^>]*>/g;
  let guard = 0;
  let match;
  while ((match = faint.exec(text)) !== null && guard++ < 50) {
    if (Number.parseFloat(match[1]) > 0.15) continue;
    text = removeGroupAt(text, match.index);
    faint.lastIndex = 0;
  }

  return Buffer.from(text.replace(/<g[^>]*>\s*<\/g>/g, ""), "utf8");
}

/** Renders a cleaned SVG at a target pixel width, preserving transparency. */
function rasterize(svg, widthPt, targetWidth) {
  return sharp(svg, { density: Math.round((PDF_DPI * targetWidth) / widthPt) }).resize({
    width: targetWidth,
  });
}

/** Pulls the first image XObject (the emerald silk backdrop) out of the PDF. */
function extractSilk(pdf) {
  const text = pdf.toString("latin1");
  const match = /<<([^]{0,2000}?\/Subtype\s*\/Image[^]{0,2000}?)>>\s*stream\r?\n/.exec(text);
  if (!match) return null;

  const header = match[1];
  const width = Number(/\/Width\s+(\d+)/.exec(header)?.[1]);
  const height = Number(/\/Height\s+(\d+)/.exec(header)?.[1]);
  if (!width || !height || !header.includes("FlateDecode")) return null;

  const start = match.index + match[0].length;
  const end = pdf.indexOf("endstream", start);
  const raw = inflateSync(pdf.subarray(start, end));
  if (raw.length < width * height * 3) return null;

  return { data: raw.subarray(0, width * height * 3), width, height, channels: 3 };
}

const kb = (buffer) => `${(buffer.length / 1024).toFixed(1)} KB`;

const pdf = readFileSync(SOURCE_PDF);
const doc = mupdf.Document.openDocument(pdf, "application/pdf");
const page = doc.loadPage(0);

mkdirSync(OUT_DIR, { recursive: true });

const box = findLogotypeBounds(page);
const aspect = box.width / box.height;
console.log(
  `Logotype at ${box.x.toFixed(1)},${box.y.toFixed(1)} ` +
    `${box.width.toFixed(1)}x${box.height.toFixed(1)}pt (ratio ${aspect.toFixed(3)})`,
);

const logotypeSvg = cleanSvg(exportRegionSvg(page, box));
writeFileSync(resolve(OUT_DIR, "logotype.svg"), logotypeSvg);
console.log(`  logotype.svg           ${kb(logotypeSvg)}`);

for (const width of [1200, 600, 320]) {
  const suffix = width === 1200 ? "" : `-${width}`;
  const png = await rasterize(logotypeSvg, box.width, width).png({ compressionLevel: 9 }).toBuffer();
  const webp = await rasterize(logotypeSvg, box.width, width)
    .webp({ quality: 94, effort: 6 })
    .toBuffer();

  writeFileSync(resolve(OUT_DIR, `logotype${suffix}.png`), png);
  writeFileSync(resolve(OUT_DIR, `logotype${suffix}.webp`), webp);
  console.log(`  logotype${suffix}.png/.webp`.padEnd(25) + `${kb(png)} / ${kb(webp)}`);
}

// Alpha-only master: lets CSS mask-image tint the mark to any brand colour.
const mask = await rasterize(logotypeSvg, box.width, 900)
  .extractChannel(3)
  .negate()
  .png({ compressionLevel: 9 })
  .toBuffer();
writeFileSync(resolve(OUT_DIR, "logotype-mask.png"), mask);
console.log(`  logotype-mask.png      ${kb(mask)}`);

const markBox = findMarkBounds(page, box);
if (markBox) {
  const markSvg = cleanSvg(exportRegionSvg(page, markBox));
  writeFileSync(resolve(OUT_DIR, "logomark.svg"), markSvg);
  console.log(
    `  logomark.svg           ${kb(markSvg)} (${markBox.width.toFixed(1)}x${markBox.height.toFixed(1)}pt)`,
  );

  const markPng = await rasterize(markSvg, markBox.width, 512)
    .png({ compressionLevel: 9 })
    .toBuffer();
  writeFileSync(resolve(OUT_DIR, "logomark.png"), markPng);
  console.log(`  logomark.png           ${kb(markPng)}`);

  // Favicon: the medallion centred on a square ivory tile.
  const tile = 256;
  const inner = await rasterize(markSvg, markBox.width, Math.round(tile * 0.62))
    .png()
    .toBuffer();
  const favicon = await sharp({
    create: { width: tile, height: tile, channels: 4, background: "#FCFAF6" },
  })
    .composite([{ input: inner, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  writeFileSync(resolve(OUT_DIR, "favicon-256.png"), favicon);
  console.log(`  favicon-256.png        ${kb(favicon)}`);
}

const silk = extractSilk(pdf);
if (silk) {
  const texture = await sharp(silk.data, {
    raw: { width: silk.width, height: silk.height, channels: 3 },
  })
    .resize({ width: 1600 })
    .webp({ quality: 82, effort: 6 })
    .toBuffer();
  writeFileSync(resolve(OUT_DIR, "silk.webp"), texture);
  console.log(`  silk.webp              ${kb(texture)}`);
}

writeFileSync(
  resolve(OUT_DIR, "SOURCE.md"),
  [
    "# Brand assets (generated)",
    "",
    "Produced by `npm run brand:logo` from `Logo/Bin Shabbir Logotype.pdf`.",
    "Do not edit these by hand — re-run the script instead.",
    "",
    `- \`logotype.svg\` — vector primary lock-up, forest green, ratio ${aspect.toFixed(3)}.`,
    "- `logotype*.png` / `*.webp` — rasters rendered from that SVG, transparent ground.",
    "- `logotype-mask.png` — alpha-only master for CSS `mask-image` tinting.",
    "- `logomark.svg` / `.png` — the calligraphy medallion on its own.",
    "- `favicon-256.png` — medallion on an ivory tile.",
    "- `silk.webp` — emerald silk backdrop lifted from the sheet, for accent panels.",
    "",
    "The hex labels printed under the swatches on the logo sheet do not match the",
    "swatches they sit beneath. The Master Brand Document is the authority for colour.",
    "",
  ].join("\n"),
);
