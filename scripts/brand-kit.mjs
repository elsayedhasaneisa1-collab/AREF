#!/usr/bin/env node
// طقم صور الهوية البصرية (Brand Kit) — يولّده من ملفات المشروع نفسها (الشخصية + الخطوط + الألوان)
// التشغيل:  node scripts/brand-kit.mjs
// المخرجات: public/brand/*.png  (المقاسات مطابقة لمتطلبات كل منصة)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "brand");
const FONT_DISPLAY = path.join(ROOT, "public/fonts/baloo-bold.ttf");
const FONT_BODY = path.join(ROOT, "public/fonts/tajawal-bold.ttf");
const FONT_BODY_REG = path.join(ROOT, "public/fonts/tajawal-regular.ttf");

const MASCOT_FILE = path.join(OUT, "aref-mascot.svg");
if (!fs.existsSync(MASCOT_FILE)) {
  console.error("public/brand/aref-mascot.svg غير موجود. صدّره من مكوّن <Mascot /> أولًا.");
  process.exit(1);
}
const MASCOT = fs.readFileSync(MASCOT_FILE, "utf8");

// نفس ألوان الموقع بالضبط
const C = {
  paper: "#faf9f3", card: "#fffef9", sage: "#c3d771", sageDeep: "#5f7434", sageMid: "#a1b46f",
  olive: "#2f3a2a", oliveSoft: "#3d4b3c", ink: "#2b3225", orange: "#df8853", gold: "#e7d2a2",
  muted: "#667057", line: "#dce4c9", pad: "#e9edd8", cream: "#f7f8ee", creamMuted: "#d7ddc9",
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);
let uid = 0;
const nextId = () => `k${++uid}`;

/** يحوّل ملف SVG إلى عنصر <svg> متداخل بأبعاد وموضع محدد */
function nest(svgText, x, y, w, h) {
  return svgText.replace(/<\?xml[^>]*\?>\s*/, "").replace(/<svg\b([^>]*)>/, `<svg x="${x}" y="${y}" width="${w}" height="${h}"$1>`);
}

/** شبكة نقاط الهوية مع تلاشٍ ناعم */
function dots(w, h, { color = "#8f9779", opacity = 0.3, size = 18, r = 1.5, from = "right" } = {}) {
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

const cloud = (x, y, s, { fill = "#fffef8", stroke = "#cfd8b9" } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M22 69C3 68 1 44 20 38c-3-23 28-37 44-20C74-8 113-1 118 24c24-10 44 7 42 23 23 0 25 23 4 24Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/></g>`;
const star = (x, y, s, fill, stroke = "#343c2a") =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="m25 3 5 16 17 6-17 5-5 17-6-17L3 25l16-6Z" fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/></g>`;
const orbit = (cx, cy, rx, ry, rot, stroke = "#c8d0af", width = 2) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="8 12"/>`;
const ring = (cx, cy, r, stroke, width = 8, opacity = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
const rect = (x, y, w, h, rx, fill, stroke = "none", sw = 0, opacity = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"/>`;

/** نص عربي مرسوم بـ pango (يدعم التشكيل والاتجاه) بخطوط المشروع */
async function label(text, { size, color, font = "display", width, align = "right", maxHeight }) {
  const family = font === "display" ? "Baloo Bhaijaan 2" : "Tajawal";
  const weight = font === "body-regular" ? "Regular" : "Bold";
  const fontfile = font === "display" ? FONT_DISPLAY : font === "body" ? FONT_BODY : FONT_BODY_REG;
  const draw = (sz) =>
    sharp({ text: { text: `<span foreground="${color}">${esc(text)}</span>`, font: `${family} ${weight} ${sz}`, fontfile, width, align, rgba: true, dpi: 72, wrap: "word-char" } })
      .png().toBuffer({ resolveWithObject: true });
  let res = await draw(size);
  if (maxHeight && res.info.height > maxHeight) res = await draw(Math.max(14, Math.floor((size * maxHeight) / res.info.height)));
  return res;
}
const right = (res, top, edge) => ({ input: res.data, top: Math.round(top), left: Math.round(edge - res.info.width) });
const center = (res, top, cx) => ({ input: res.data, top: Math.round(top), left: Math.round(cx - res.info.width / 2) });
const left = (res, top, x) => ({ input: res.data, top: Math.round(top), left: Math.round(x) });

async function render(w, h, svg, layers, file) {
  const out = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`), { density: 72 })
    .resize(w, h).composite(layers).png({ compressionLevel: 9 }).toBuffer();
  fs.writeFileSync(path.join(OUT, file), out);
  return { file, w, h, kb: Math.round(out.length / 1024) };
}

/** شارة صغيرة (pill) بعرض على قد النص */
async function pill(text, { size = 24, color = C.sageDeep, fill = "#edf2df", stroke = "#d8e3bf", edge, top, padX = 24, padY = 12, centerX }) {
  const t = await label(text, { size, color, font: "body", width: 600 });
  const w = t.info.width + padX * 2;
  const h = t.info.height + padY * 2;
  const x = centerX !== undefined ? Math.round(centerX - w / 2) : Math.round(edge - w);
  return {
    svg: rect(x, top, w, h, h / 2, fill, stroke, 2),
    layer: { input: t.data, top: Math.round(top + padY), left: Math.round(x + padX) },
  };
}

const results = [];

// 1) صورة بروفايل واتساب — 1080×1080 (واتساب يقصها دائرة: كل المحتوى داخل الدائرة)
{
  const W = 1080, H = 1080;
  const svg =
    rect(0, 0, W, H, 0, C.paper) + dots(W, H, { opacity: 0.28 }) +
    `<circle cx="540" cy="515" r="330" fill="${C.pad}"/>` + orbit(540, 515, 415, 345, -21) +
    ring(540, 540, 506, C.sageMid, 8, 0.6) +
    star(120, 190, 1.5, C.gold) + star(905, 235, 1.0, C.sage) + star(160, 830, 0.9, C.sage) +
    cloud(70, 720, 1.15) + cloud(800, 95, 0.85) + nest(MASCOT, 220, 205, 640, 600);
  results.push(await render(W, H, svg, [], "whatsapp-profile.png"));
}

// 2) صورة بروفايل فيسبوك — 1080×1080 (خلفية داكنة + الاسم)
{
  const W = 1080, H = 1080;
  const name = await label("مين عارفك؟", { size: 96, color: C.cream, width: 800 });
  const svg =
    rect(0, 0, W, H, 0, C.olive) + `<circle cx="540" cy="500" r="350" fill="${C.oliveSoft}"/>` +
    dots(W, H, { color: "#aabb8a", opacity: 0.2 }) + orbit(540, 500, 420, 350, -21, "#758564") +
    ring(540, 540, 506, C.sage, 8, 0.5) +
    star(120, 185, 1.5, C.orange) + star(900, 250, 1.0, C.sage) + star(150, 820, 0.9, C.gold) +
    nest(MASCOT, 235, 175, 610, 572);
  results.push(await render(W, H, svg, [center(name, 820, 540)], "facebook-profile.png"));
}

// 3) بانر فيسبوك — 1640×624 (المحتوى المهم داخل المنطقة الآمنة للموبايل في الوسط)
{
  const W = 1640, H = 624, EDGE = 905;
  const kicker = await pill("تحدي الصحوبية", { size: 26, edge: EDGE, top: 118 });
  const title = await label("مين عارفك؟", { size: 132, color: C.ink, width: 900 });
  const sub = await label("اسأل صحابك… واكتشف مين حافظك بجد", { size: 35, color: C.muted, font: "body", width: 600, maxHeight: 60 });
  const badges = await label("ببلاش  ·  من غير تسجيل إجباري  ·  يلعب من الموبايل", { size: 26, color: C.sageDeep, font: "body", width: 620 });
  const svg =
    rect(0, 0, W, H, 0, C.paper) + dots(W, H, { opacity: 0.3, from: "left" }) +
    `<circle cx="1165" cy="300" r="255" fill="${C.pad}"/>` + orbit(1165, 300, 320, 265, -18) +
    kicker.svg + cloud(90, 80, 1.05) + cloud(1440, 430, 0.8) + star(985, 95, 1.2, C.gold) + star(1390, 120, 0.9, C.sage) +
    nest(MASCOT, 965, 100, 400, 375);
  results.push(await render(W, H, svg, [kicker.layer, right(title, 195, EDGE), right(sub, 372, EDGE), right(badges, 478, EDGE)], "facebook-cover.png"));
}

// 4) توقيع الإيميل الرسمي — 1200×360 (يُعرض عادة بعرض 600px)
{
  const W = 1200, H = 360, EDGE = 828;
  const title = await label("مين عارفك؟", { size: 82, color: C.ink, width: 600 });
  const tag = await label("تحدي الصحوبية — اسأل صحابك واكتشف مين حافظك بجد", { size: 23, color: C.muted, font: "body", width: 600, maxHeight: 44 });
  const contact = await label("واتساب: 01128351702", { size: 26, color: C.ink, font: "body", width: 400 });
  const credit = await label("EL-sayed Hasan™", { size: 24, color: C.orange, font: "body", width: 300 });
  const svg =
    rect(0, 0, W, H, 30, C.card) + rect(9, 9, W - 18, H - 18, 23, "none", C.line, 2) +
    dots(W, H, { opacity: 0.22, from: "right" }) +
    `<circle cx="1032" cy="180" r="128" fill="${C.pad}"/>` + orbit(1032, 180, 150, 128, -16) +
    star(930, 62, 0.8, C.gold) + nest(MASCOT, 905, 60, 250, 234);
  results.push(await render(W, H, svg, [right(title, 58, EDGE), right(tag, 162, EDGE), right(contact, 252, EDGE), left(credit, 296, 44)], "email-signature.png"));
}

// 5) هيدر الإيميل الرسمي — 1200×400
{
  const W = 1200, H = 400, EDGE = 800;
  const kicker = await pill("تحدي الصحوبية", { size: 24, color: C.ink, fill: C.sage, stroke: C.sage, edge: EDGE, top: 62 });
  const title = await label("مين عارفك؟", { size: 118, color: C.cream, width: 800 });
  const sub = await label("لعبة أسئلة بين الصحاب… والنتيجة هتقول!", { size: 32, color: C.creamMuted, font: "body", width: 640, maxHeight: 60 });
  const svg =
    rect(0, 0, W, H, 0, C.olive) + `<circle cx="1005" cy="200" r="172" fill="${C.oliveSoft}"/>` +
    dots(W, H, { color: "#aabb8a", opacity: 0.2, from: "left" }) + orbit(1005, 200, 215, 180, -18, "#758564") +
    kicker.svg + star(870, 70, 1.0, C.orange) + star(1130, 330, 0.8, C.sage) + nest(MASCOT, 852, 42, 310, 290);
  results.push(await render(W, H, svg, [kicker.layer, right(title, 118, EDGE), right(sub, 268, EDGE)], "email-header.png"));
}

// 6) هيدر X (تويتر) — 1500×500
{
  const W = 1500, H = 500, EDGE = 1030;
  const kicker = await pill("تحدي الصحوبية", { size: 26, edge: EDGE, top: 78 });
  const title = await label("مين عارفك؟", { size: 124, color: C.ink, width: 900 });
  const sub = await label("اسأل صحابك… وشوف مين عارفك بجد", { size: 40, color: C.muted, font: "body", width: 640, maxHeight: 70 });
  const svg =
    rect(0, 0, W, H, 0, C.paper) + dots(W, H, { opacity: 0.3, from: "left" }) +
    `<circle cx="1275" cy="250" r="205" fill="${C.pad}"/>` + orbit(1275, 250, 262, 218, -18) +
    kicker.svg + cloud(70, 60, 0.95) + star(1100, 70, 1.1, C.gold) + star(1440, 90, 0.8, C.sage) + nest(MASCOT, 1088, 62, 376, 352);
  results.push(await render(W, H, svg, [kicker.layer, right(title, 148, EDGE), right(sub, 305, EDGE)], "x-header.png"));
}

// 7) بانر لينكدإن — 1584×396
{
  const W = 1584, H = 396, EDGE = 1150;
  const title = await label("مين عارفك؟", { size: 104, color: C.ink, width: 800 });
  const sub = await label("تحدي الصحوبية — لعبة عربية بين الصحاب", { size: 36, color: C.muted, font: "body", width: 700, maxHeight: 60 });
  const credit = await label("Developed by EL-sayed Hasan™", { size: 24, color: C.orange, font: "body", width: 500 });
  const svg =
    rect(0, 0, W, H, 0, C.paper) + dots(W, H, { opacity: 0.28, from: "left" }) +
    `<circle cx="1375" cy="198" r="165" fill="${C.pad}"/>` + orbit(1375, 198, 205, 172, -16) +
    star(1185, 48, 1.0, C.gold) + cloud(60, 250, 0.85) + nest(MASCOT, 1205, 22, 345, 323);
  results.push(await render(W, H, svg, [right(title, 62, EDGE), right(sub, 198, EDGE), right(credit, 284, EDGE)], "linkedin-banner.png"));
}

// 8) بطاقة مشاركة عامة (Open Graph) — 1200×630
{
  const W = 1200, H = 630, EDGE = 1140;
  const kicker = await pill("لعبة الصحوبية بالعربي", { size: 26, edge: EDGE, top: 84 });
  const title = await label("مين عارفك؟", { size: 124, color: C.ink, width: 800 });
  const sub = await label("اعمل تحديك واعرف مين صاحب العمر", { size: 46, color: C.sageDeep, width: 760, maxHeight: 70 });
  const line3 = await label("أسئلة على مزاجك  ·  دعوة للشلّة  ·  لحظة الحقيقة", { size: 30, color: C.muted, font: "body", width: 760 });
  const cta = await pill("اعمل تحدّيك ←", { size: 28, color: C.cream, fill: C.ink, stroke: C.ink, edge: EDGE, top: 492, padX: 30, padY: 14 });
  const credit = await label("اتعملت للصحاب · EL-sayed Hasan™", { size: 22, color: C.muted, font: "body", width: 500 });
  const svg =
    rect(0, 0, W, H, 0, C.paper) + dots(W, H, { opacity: 0.3, from: "left" }) +
    `<circle cx="300" cy="320" r="255" fill="${C.pad}"/>` + orbit(300, 320, 310, 262, -16) +
    kicker.svg + cta.svg + cloud(40, 60, 0.9) + cloud(1050, 470, 0.7) + star(520, 80, 1.2, C.gold) + star(70, 520, 0.9, C.sage) +
    nest(MASCOT, 62, 92, 478, 448);
  results.push(await render(W, H, svg, [kicker.layer, right(title, 138, EDGE), right(sub, 300, EDGE), right(line3, 396, EDGE), cta.layer, left(credit, 556, 62)], "og-card.png"));
}

// 9) بوست سوشيال (مربّع) — 1080×1080
{
  const W = 1080, H = 1080;
  const kicker = await pill("تحدي الصحوبية", { size: 28, centerX: 540, top: 96 });
  const title = await label("مين عارفك؟", { size: 150, color: C.ink, width: 900 });
  const sub = await label("اسأل صحابك… وشوف مين عارفك بجد", { size: 42, color: C.muted, font: "body", width: 800 });
  const cta = await pill("اعمل تحديك دلوقتي", { size: 32, color: C.cream, fill: C.ink, stroke: C.ink, centerX: 540, top: 948, padX: 44, padY: 18 });
  const svg =
    rect(0, 0, W, H, 0, C.paper) + dots(W, H, { opacity: 0.28 }) +
    `<circle cx="540" cy="600" r="250" fill="${C.pad}"/>` + orbit(540, 600, 315, 262, -18) +
    kicker.svg + cta.svg + star(130, 210, 1.3, C.gold) + star(930, 300, 1.0, C.sage) + cloud(60, 420, 0.95) + cloud(850, 760, 0.8) +
    nest(MASCOT, 300, 380, 480, 450);
  results.push(await render(W, H, svg, [kicker.layer, center(title, 168, 540), center(sub, 850, 540), cta.layer], "social-post.png"));
}

console.table(results);
console.log(`تم توليد ${results.length} صورة في public/brand`);
