// أدوات مشتركة لتوليد صور الهوية البصرية (Brand Kit + Posters)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export const ROOT = path.resolve(import.meta.dirname, "..", "..");
export const OUT = path.join(ROOT, "public", "brand");
export const FONTS = {
  display: path.join(ROOT, "public/fonts/baloo-bold.ttf"),
  body: path.join(ROOT, "public/fonts/tajawal-bold.ttf"),
  bodyRegular: path.join(ROOT, "public/fonts/tajawal-regular.ttf"),
};

// نفس ألوان الموقع بالضبط
export const C = {
  paper: "#faf9f3", card: "#fffef9", sage: "#c3d771", sageDeep: "#5f7434", sageMid: "#a1b46f",
  olive: "#2f3a2a", oliveSoft: "#3d4b3c", ink: "#2b3225", orange: "#df8853", gold: "#e7d2a2",
  muted: "#667057", line: "#dce4c9", pad: "#e9edd8", cream: "#f7f8ee", creamMuted: "#d7ddc9",
};

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);

let uid = 0;
export const nextId = () => `k${++uid}`;

/** يقرأ ملف SVG من public/brand */
export const readSvg = (name) => fs.readFileSync(path.join(OUT, name), "utf8");

/** يحوّل ملف SVG إلى عنصر <svg> متداخل بأبعاد وموضع محدد */
export function nest(svgText, x, y, w, h) {
  return svgText.replace(/<\?xml[^>]*\?>\s*/, "").replace(/<svg\b([^>]*)>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"$1>`);
}

/** شبكة نقاط الهوية مع تلاشٍ ناعم */
export function dots(w, h, { color = "#8f9779", opacity = 0.3, size = 18, r = 1.5, from = "right" } = {}) {
  const id = nextId();
  const x1 = from === "right" ? 1 : 0;
  const x2 = from === "right" ? 0 : 1;
  return (
    `<defs><pattern id="${id}p" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="${r}" fill="${color}" opacity="${opacity}"/></pattern>` +
    `<linearGradient id="${id}g" x1="${x1}" y1="0" x2="${x2}" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>` +
    `<mask id="${id}m"><rect width="${w}" height="${h}" fill="url(#${id}g)"/></mask></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#${id}p)" mask="url(#${id}m)"/>`
  );
}

export const cloud = (x, y, s, { fill = "#fffef8", stroke = "#cfd8b9" } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M22 69C3 68 1 44 20 38c-3-23 28-37 44-20C74-8 113-1 118 24c24-10 44 7 42 23 23 0 25 23 4 24Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/></g>`;
export const star = (x, y, s, fill, stroke = "#343c2a") =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="m25 3 5 16 17 6-17 5-5 17-6-17L3 25l16-6Z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
export const orbit = (cx, cy, rx, ry, rot, stroke = "#c8d0af", width = 2) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="8 12"/>`;
export const ring = (cx, cy, r, stroke, width = 8, opacity = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
export const rect = (x, y, w, h, rx, fill, stroke = "none", sw = 0, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"/>`;

/** تدرّج رأسي شفاف ← لون (لإبراز النص فوق الصور) */
export function fade(id, color, y0, y1, opacity = 1) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="${y0}" stop-color="${color}" stop-opacity="0"/><stop offset="${y1}" stop-color="${color}" stop-opacity="${opacity}"/></linearGradient></defs>`;
}

/** نص عربي مرسوم بـ pango (يدعم التشكيل والاتجاه) بخطوط المشروع */
export async function label(text, { size, color, font = "display", width, align = "right", maxHeight }) {
  const family = font === "display" ? "Baloo Bhaijaan 2" : "Tajawal";
  const weight = font === "body-regular" ? "Regular" : "Bold";
  const fontfile = FONTS[font] ?? FONTS.body;
  const boxWidth = Math.max(1, Math.round(width));
  const draw = (sz) =>
    sharp({ text: { text: `<span foreground="${color}">${esc(text)}</span>`, font: `${family} ${weight} ${Math.round(sz)}`, fontfile, width: boxWidth, align, rgba: true, dpi: 72, wrap: "word-char" } })
      .png().toBuffer({ resolveWithObject: true });
  let res = await draw(size);
  if (maxHeight && res.info.height > maxHeight) res = await draw(Math.max(12, Math.floor((size * maxHeight) / res.info.height)));
  return res;
}
export const right = (res, top, edge) => ({ input: res.data, top: Math.round(top), left: Math.round(edge - res.info.width) });
export const center = (res, top, cx) => ({ input: res.data, top: Math.round(top), left: Math.round(cx - res.info.width / 2) });
export const left = (res, top, x) => ({ input: res.data, top: Math.round(top), left: Math.round(x) });

/** شارة (pill) بعرض على قد النص — تُرجع جزء SVG + طبقة النص */
export async function pill(text, { size = 24, color = C.sageDeep, fill = "#edf2df", stroke = "#d8e3bf", edge, left: lx, top, centerX, padX = 24, padY = 12, sw = 2 }) {
  const t = await label(text, { size, color, font: "body", width: Math.max(600, size * 22) });
  const w = t.info.width + padX * 2;
  const h = t.info.height + padY * 2;
  const x = centerX !== undefined ? Math.round(centerX - w / 2) : lx !== undefined ? Math.round(lx) : Math.round(edge - w);
  return {
    svg: rect(x, top, w, h, h / 2, fill, stroke, sw),
    layer: { input: t.data, top: Math.round(top + padY), left: Math.round(x + padX) },
    w, h,
  };
}

/** يدمج خلفية (اختيارية) + طبقة SVG + نصوص ويكتب الملف */
export async function compose({ w, h, base = null, svg = "", layers = [], file, format = "png", quality = 92 }) {
  const overlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`);
  const canvas = base ? sharp(base) : sharp({ create: { width: w, height: h, channels: 4, background: C.paper } });
  const img = canvas.composite([{ input: overlay, top: 0, left: 0 }, ...layers]);
  const out = format === "jpg"
    ? await img.jpeg({ quality, chromaSubsampling: "4:4:4" }).toBuffer()
    : await img.png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(OUT, file), out);
  return { file, w, h, kb: Math.round(out.length / 1024) };
}
