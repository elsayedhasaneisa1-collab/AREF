#!/usr/bin/env node
// بوسترات احترافية بنفس هوية «مين عارفك؟» — خلفية مرسومة + شخصية عارف + تايبوجرافي عربي
// التشغيل:  node scripts/posters.mjs
// المخرجات: public/brand/posters/*
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { OUT, C, readSvg, nest, dots, cloud, star, orbit, rect, fade, label, right, center, left, pill, compose } from "./lib/brand.mjs";

const DIR = path.join(OUT, "posters");
fs.mkdirSync(DIR, { recursive: true });
const file = (name) => path.join("posters", name);

const MASCOT = readSvg("aref-mascot.svg");
const SURPRISED = readSvg("aref-mascot-surprised.svg");
const THINKING = readSvg("aref-mascot-thinking.svg");
const MARK = readSvg("aref-mark.svg");

/** خلفية مرسومة مقصوصة على مقاس البوستر مع تنعيم خفيف للعمق */
const bg = (name, w, h, { blur = 1.3, position = "centre" } = {}) => {
  const stem = path.join(OUT, "backgrounds", name.replace(/\.(png|jpe?g)$/i, ""));
  const source = [`${stem}.jpg`, `${stem}.png`, `${stem}.jpeg`].find((p) => fs.existsSync(p));
  if (!source) throw new Error(`خلفية غير موجودة: ${name}`);
  return sharp(source).resize(w, h, { fit: "cover", position }).blur(blur).png().toBuffer();
};

const svgLayer = (w, h, inner) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`);
const mascotLayer = (w, h, svg, x, y, mw) => ({ input: svgLayer(w, h, nest(svg, x, y, mw, Math.round((mw * 440) / 470))), top: 0, left: 0 });

/** شريط علوي: الشعار + الاسم + شارة اختيارية */
async function topBar({ w, S = 1, y = 64, dark = false, kicker }) {
  const m = 56 * S;
  const size = 50 * S;
  const mark = nest(MARK, w - m - size, y, size, size);
  const word = await label("مين عارفك؟", { size: 32 * S, color: dark ? C.cream : C.ink, width: 340 * S });
  const layers = [right(word, y + 9 * S, w - m - size - 12 * S)];
  let svg = mark;
  if (kicker) {
    const p = await pill(kicker, { size: 21 * S, left: m, top: y + 5 * S, padX: 20 * S, padY: 10 * S, ...(dark ? { color: C.ink, fill: C.sage, stroke: C.sage } : {}) });
    svg += p.svg;
    layers.push(p.layer);
  }
  return { svg, layers };
}

/** شريط سفلي: اسم المطوّر + واتساب */
async function credit({ w, S = 1, y, dark = false }) {
  const a = await label("EL-sayed Hasan™", { size: 23 * S, color: C.orange, font: "body", width: 420 * S });
  const b = await label("واتساب: 01128351702", { size: 23 * S, color: dark ? C.cream : C.ink, font: "body", width: 420 * S });
  return [left(a, y, 56 * S), right(b, y, w - 56 * S)];
}

/** صف شارات متمركز */
async function chips(items, { cx, top, gap = 16, size = 24, padX = 22, padY = 11, color = C.ink, fill = C.sage, stroke = C.sage }) {
  const measured = [];
  for (const text of items) {
    const t = await label(text, { size, color, font: "body", width: size * 22 });
    measured.push({ t, w: t.info.width + padX * 2, h: t.info.height + padY * 2 });
  }
  const total = measured.reduce((s, m) => s + m.w, 0) + gap * (measured.length - 1);
  let x = Math.round(cx - total / 2);
  const svgs = [];
  const layers = [];
  for (const m of measured) {
    svgs.push(rect(x, top, m.w, m.h, m.h / 2, fill, stroke, 2));
    layers.push({ input: m.t.data, top: Math.round(top + padY), left: Math.round(x + padX) });
    x += m.w + gap;
  }
  return { svg: svgs.join(""), layers };
}

const frame = (w, h, S, color = "#ffffff", opacity = 0.5) => rect(24 * S, 24 * S, w - 48 * S, h - 48 * S, 30 * S, "none", color, 2 * S, opacity);
const results = [];

// ───────────────────────── 1) البوستر الرئيسي (مرج) ─────────────────────────
async function hero({ w, h, S, name, format = "png" }) {
  const base = await bg("meadow.png", w, h, { blur: 1.2 * S });
  const bar = await topBar({ w, S, y: 62 * S, kicker: "تحدي الصحوبية" });
  const title = await label("مين عارفك؟", { size: 196 * S, color: C.ink, width: w - 80 * S });
  const sub = await label("اسأل صحابك… وشوف مين حافظك بجد", { size: 43 * S, color: C.ink, font: "body", width: w - 120 * S });
  const badges = await chips(["ببلاش", "من غير تسجيل", "من الموبايل"], { cx: w / 2, top: 1092 * S, gap: 14 * S, size: 23 * S, padX: 22 * S, padY: 11 * S });
  const cta = await pill("اعمل تحديك دلوقتي", { size: 34 * S, color: C.cream, fill: C.ink, stroke: C.ink, centerX: w / 2, top: 1164 * S, padX: 46 * S, padY: 17 * S });
  const mw = 520 * S;
  const mx = Math.round((w - mw) / 2);
  const my = 585 * S;
  const idTop = `t${results.length}a`;
  const idBot = `t${results.length}b`;
  const svg =
    `<rect width="${w}" height="${h}" fill="${C.paper}" opacity="0.1"/>` +
    fade(idTop, C.paper, 0, 1, 0.5) + `<rect width="${w}" height="${470 * S}" fill="url(#${idTop})"/>` +
    fade(idBot, C.olive, 0, 1, 0.66) + `<rect y="${h - 330 * S}" width="${w}" height="${330 * S}" fill="url(#${idBot})"/>` +
    `<circle cx="${w / 2}" cy="${my + mw * 0.45}" r="${mw * 0.56}" fill="${C.pad}" opacity="0.6"/>` +
    orbit(w / 2, my + mw * 0.45, mw * 0.7, mw * 0.58, -18) +
    frame(w, h, S) + bar.svg + badges.svg + cta.svg +
    star(92 * S, 560 * S, 1.5 * S, C.gold) + star(950 * S, 610 * S, 1.0 * S, C.sage);
  const layers = [
    ...bar.layers,
    center(title, 186 * S, w / 2),
    center(sub, 468 * S, w / 2),
    mascotLayer(w, h, MASCOT, mx, my, mw),
    ...badges.layers,
    cta.layer,
    ...(await credit({ w, S, y: 1284 * S, dark: true })),
  ];
  results.push(await compose({ w, h, base, svg, layers, file: file(name), format }));
}

// ───────────────────────── 2) بوستر لحظة الحقيقة (مسرح) ─────────────────────────
{
  const w = 1080, h = 1350;
  const base = await bg("stage.png", w, h, { blur: 1.6 });
  const bar = await topBar({ w, y: 62, dark: true, kicker: "لحظة الحقيقة" });
  const title = await label("لحظة الحقيقة", { size: 150, color: C.cream, width: 960 });
  const sub = await label("مشهد سينمائي بيعلن مين حافظك بجد… ومين بيألف عليك", { size: 33, color: C.creamMuted, font: "body", width: 940, maxHeight: 60 });
  const mark = await label("؟", { size: 620, color: "#46563a", width: 700 });
  const cta = await pill("جرّب تحدي الشلّة", { size: 34, color: C.ink, fill: C.sage, stroke: C.sage, centerX: w / 2, top: 1160, padX: 46, padY: 17 });
  const mw = 520;
  const svg =
    `<defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="24"/></filter></defs>` +
    `<rect width="${w}" height="${h}" fill="${C.olive}" opacity="0.2"/>` +
    `<polygon points="270,0 420,0 620,1000 60,1000" fill="${C.cream}" opacity="0.13" filter="url(#soft)"/>` +
    `<polygon points="660,0 810,0 1020,1000 460,1000" fill="${C.cream}" opacity="0.13" filter="url(#soft)"/>` +
    frame(w, h, 1, C.sage, 0.35) + bar.svg + cta.svg +
    star(118, 470, 1.4, C.orange) + star(935, 520, 1.0, C.sage);
  const layers = [
    ...bar.layers,
    center(title, 190, w / 2),
    center(sub, 372, w / 2),
    center(mark, 430, w / 2),
    mascotLayer(w, h, SURPRISED, Math.round((w - mw) / 2), 560, mw),
    cta.layer,
    ...(await credit({ w, y: 1284, dark: true })),
  ];
  results.push(await compose({ w, h, base, svg, layers, file: file("poster-reveal.png") }));
}

// ───────────────────────── 3) بوستر الـ ٣ خطوات (فيكتور) ─────────────────────────
{
  const w = 1080, h = 1350;
  const bar = await topBar({ w, y: 62, kicker: "إزاي نلعب؟" });
  const title = await label("٣ خطوات", { size: 150, color: C.ink, width: 900 });
  const sub = await label("وتعرف مين عارفك بجد", { size: 50, color: C.sageDeep, width: 900 });
  const steps = [
    ["١", "اعمل تحديك", "اكتب أسئلتك وحدّد الإجابة الصح"],
    ["٢", "ابعته للشلّة", "لينك أو كود أو QR على أي منصة"],
    ["٣", "شوف النتيجة", "مشهد درامي وترتيب الصحاب"],
  ];
  const cx = 80, cw = 920, ch = 150;
  let cardsSvg = "";
  const cardLayers = [];
  for (let i = 0; i < steps.length; i++) {
    const y = 450 + i * 170;
    const [num, head, desc] = steps[i];
    const n = await label(num, { size: 44, color: C.ink, width: 120 });
    const hd = await label(head, { size: 44, color: C.ink, width: 640 });
    const ds = await label(desc, { size: 27, color: C.muted, font: "body", width: 660 });
    cardsSvg += rect(cx, y, cw, ch, 28, C.card, C.line, 2) + `<circle cx="${cx + 78}" cy="${y + ch / 2}" r="38" fill="${C.sage}"/>`;
    cardLayers.push(center(n, y + ch / 2 - n.info.height / 2, cx + 78), right(hd, y + 26, cx + cw - 44), right(ds, y + 92, cx + cw - 44));
  }
  const cta = await pill("ابدأ أول تحدّي", { size: 34, color: C.cream, fill: C.ink, stroke: C.ink, edge: w - 80, top: 1090, padX: 46, padY: 17 });
  const mw = 300;
  const svg =
    rect(0, 0, w, h, 0, C.paper) + dots(w, h, { opacity: 0.3 }) +
    `<circle cx="930" cy="180" r="210" fill="${C.pad}"/>` + orbit(930, 180, 260, 215, -18) +
    frame(w, h, 1, C.sageMid, 0.35) + bar.svg + cardsSvg + cta.svg +
    star(150, 250, 1.3, C.gold) + cloud(760, 1010, 0.8);
  const layers = [
    ...bar.layers,
    center(title, 170, w / 2),
    center(sub, 348, w / 2),
    ...cardLayers,
    mascotLayer(w, h, THINKING, 80, 975, mw),
    cta.layer,
    ...(await credit({ w, y: 1284 })),
  ];
  results.push(await compose({ w, h, svg, layers, file: file("poster-steps.png") }));
}

// ───────────────────────── 4) بوستر المشاركة (غروب) ─────────────────────────
{
  const w = 1080, h = 1350;
  const base = await bg("dusk.png", w, h, { blur: 1.4 });
  const bar = await topBar({ w, y: 62, dark: true, kicker: "مشاركة سهلة" });
  const title = await label("شاركها مع الشلّة", { size: 128, color: C.cream, width: 960 });
  const sub = await label("لينك واحد… وكل منصة بتوصلها بضغطة", { size: 39, color: C.creamMuted, font: "body", width: 900 });
  const row = await chips(["واتساب", "فيسبوك", "تيليجرام", "X", "ماسنجر"], { cx: w / 2, top: 440, gap: 14, size: 26, padX: 26, padY: 13, color: C.ink, fill: C.sage, stroke: C.sage });
  const cta = await pill("ابعت أول تحدي", { size: 34, color: C.ink, fill: C.sage, stroke: C.sage, centerX: w / 2, top: 1140, padX: 46, padY: 17 });
  const mw = 540;
  const idTop = "s1";
  const idBot = "s2";
  const svg =
    `<rect width="${w}" height="${h}" fill="${C.olive}" opacity="0.1"/>` +
    fade(idTop, C.olive, 0, 1, 0.45) + `<rect width="${w}" height="${560}" fill="url(#${idTop})"/>` +
    fade(idBot, C.paper, 0, 1, 0.55) + `<rect y="${h - 300}" width="${w}" height="${300}" fill="url(#${idBot})"/>` +
    `<circle cx="${w / 2}" cy="820" r="300" fill="${C.pad}" opacity="0.4"/>` + orbit(w / 2, 820, 370, 305, -18, "#e6ead6") +
    frame(w, h, 1, "#ffffff", 0.4) + bar.svg + row.svg + cta.svg +
    star(105, 545, 1.3, C.gold) + star(945, 590, 1.0, C.orange);
  const layers = [
    ...bar.layers,
    center(title, 186, w / 2),
    center(sub, 352, w / 2),
    ...row.layers,
    mascotLayer(w, h, MASCOT, Math.round((w - mw) / 2), 560, mw),
    cta.layer,
    ...(await credit({ w, y: 1284 })),
  ];
  results.push(await compose({ w, h, base, svg, layers, file: file("poster-share.png") }));
}

// ───────────────────────── 5) ستوري عمودي 1080×1920 ─────────────────────────
{
  const w = 1080, h = 1920;
  const base = await bg("dusk.png", w, h, { blur: 1.8 });
  const mark = nest(MARK, Math.round((w - 64) / 2), 248, 64, 64);
  const word = await label("مين عارفك؟", { size: 42, color: C.cream, width: 500 });
  const l1 = await label("مين", { size: 215, color: C.cream, width: 960 });
  const l2 = await label("عارفك؟", { size: 215, color: C.sage, width: 960 });
  const kick = await pill("تحدي الصحوبية", { size: 30, color: C.ink, fill: C.sage, stroke: C.sage, centerX: w / 2, top: 972, padX: 34, padY: 14 });
  const cta = await pill("اعمل تحديك دلوقتي", { size: 36, color: C.cream, fill: C.ink, stroke: C.ink, centerX: w / 2, top: 1572, padX: 48, padY: 18 });
  const cr = await label("EL-sayed Hasan™  ·  واتساب 01128351702", { size: 24, color: C.cream, font: "body", width: 900 });
  const mw = 520;
  const idTop = "st1";
  const idBot = "st2";
  const svg =
    `<rect width="${w}" height="${h}" fill="${C.olive}" opacity="0.14"/>` +
    fade(idTop, C.olive, 0, 1, 0.55) + `<rect width="${w}" height="700" fill="url(#${idTop})"/>` +
    fade(idBot, C.olive, 0, 1, 0.6) + `<rect y="${h - 520}" width="${w}" height="${520}" fill="url(#${idBot})"/>` +
    `<circle cx="${w / 2}" cy="1300" r="290" fill="${C.pad}" opacity="0.4"/>` + orbit(w / 2, 1300, 360, 300, -18, "#e6ead6") +
    frame(w, h, 1, "#ffffff", 0.35) + mark + kick.svg + cta.svg +
    star(170, 470, 1.5, C.gold) + star(900, 560, 1.1, C.orange) + star(180, 1500, 1.0, C.sage);
  const layers = [
    center(word, 322, w / 2),
    center(l1, 400, w / 2),
    center(l2, 650, w / 2),
    kick.layer,
    mascotLayer(w, h, MASCOT, Math.round((w - mw) / 2), 1050, mw),
    cta.layer,
    center(cr, 1790, w / 2),
  ];
  results.push(await compose({ w, h, base, svg, layers, file: file("poster-story.png") }));
}

await hero({ w: 1080, h: 1350, S: 1, name: "poster-hero.png" });
// 6) نسخة للطباعة A4 (300dpi) — نفس التصميم بمقاس 2480×3508
await hero({ w: 2480, h: 3508, S: 2480 / 1080, name: "poster-print-a4.jpg", format: "jpg" });

console.table(results);
console.log(`تم توليد ${results.length} بوستر في public/brand/posters`);
