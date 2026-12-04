export type Question = { id: string; text: string; options: string[]; category: string };
export type SavedQuestion = Question & { answer: number };
export const socialPlatforms = { instagram: "إنستغرام", facebook: "فيسبوك", tiktok: "تيك توك", telegram: "تيليجرام", xSocial: "X", youtube: "يوتيوب", whatsapp: "واتساب", threads: "ثريدز" } as const;
export type SocialPlatform = keyof typeof socialPlatforms;
export type SocialLink = { platform: SocialPlatform; url: string };
export type SiteSettings = {
  siteName: string; heroTitle: string; heroAccent: string; heroDescription: string;
  announcement: string; maxQuestions: number; allowCustom: boolean; soundEnabled: boolean;
  voiceEnabled: boolean; publicLeaderboard: boolean; sitePaused: boolean; socialLinks: SocialLink[]; readyBank: boolean;
};
export const defaultSettings: SiteSettings = {
  siteName: "مين عارفك؟", heroTitle: "صحابك كتير…", heroAccent: "بس مين عارفك؟",
  heroDescription: "اعمل تحديك، ابعته لصحابك، وسيب «عارف» يكشف لك مين حافظك بجد… ومين بيألف عليك!",
  announcement: "", maxQuestions: 15, allowCustom: true, soundEnabled: true, voiceEnabled: true, publicLeaderboard: true, sitePaused: false, socialLinks: [], readyBank: true,
};
export const categories = ["كل الأسئلة", "على مزاجك", "حكاياتنا", "طباع وأسرار", "أحلام وخيال"];
export type Leader = { id: number; name: string; avatar: string; score: number; total: number; ownerName: string; createdAt: string };
export const avatars = [
  { id: "m1", name: "هيثم", group: "شبابي", bg: "#e5ead4", shirt: "#a1b46f", skin: "#d9a07e", hair: "#302c24", style: 0 },
  { id: "m2", name: "سليم", group: "شبابي", bg: "#f2e2cb", shirt: "#ce8b60", skin: "#a56e50", hair: "#2f2620", style: 1 },
  { id: "m3", name: "يوسف", group: "شبابي", bg: "#e1e6dd", shirt: "#7f997d", skin: "#edba96", hair: "#6f4e33", style: 2 },
  { id: "m4", name: "آدم", group: "شبابي", bg: "#f3edcf", shirt: "#b6a45d", skin: "#b98464", hair: "#312622", style: 3 },
  { id: "m5", name: "زياد", group: "شبابي", bg: "#e6ecdf", shirt: "#88a07c", skin: "#8f5f45", hair: "#241d19", style: 4 },
  { id: "m6", name: "كريم", group: "شبابي", bg: "#f1e6d3", shirt: "#d0a06a", skin: "#efc4a3", hair: "#8a5b34", style: 5 },
  { id: "m7", name: "مروان", group: "شبابي", bg: "#dfe6da", shirt: "#6f8f7c", skin: "#c98f6c", hair: "#2b2320", style: 6 },
  { id: "m8", name: "أدهم", group: "شبابي", bg: "#efe8d4", shirt: "#a9a45e", skin: "#e0b18d", hair: "#4a3526", style: 7 },
  { id: "m9", name: "فارس", group: "شبابي", bg: "#e3e9d2", shirt: "#93ab6c", skin: "#a9714f", hair: "#1f1a17", style: 8 },
  { id: "m10", name: "زيز", group: "شبابي", bg: "#eee2d6", shirt: "#c5836c", skin: "#f0c9a8", hair: "#b07a3f", style: 9 },
  { id: "f1", name: "ليلى", group: "بناتي", bg: "#f0e1d8", shirt: "#cb9a85", skin: "#efbfa0", hair: "#55392b", style: 10 },
  { id: "f2", name: "نور", group: "بناتي", bg: "#e6ebd9", shirt: "#8fa66a", skin: "#ba8364", hair: "#6d8056", style: 11 },
  { id: "f3", name: "جميلة", group: "بناتي", bg: "#f0e8d1", shirt: "#cd975f", skin: "#965c45", hair: "#3b2b25", style: 12 },
  { id: "f4", name: "روز", group: "بناتي", bg: "#e4e9dc", shirt: "#8a9c7b", skin: "#dca987", hair: "#75523e", style: 13 },
  { id: "f5", name: "ملك", group: "بناتي", bg: "#efe3e6", shirt: "#b98a9b", skin: "#f3c8b1", hair: "#2f2422", style: 14 },
  { id: "f6", name: "سارة", group: "بناتي", bg: "#e2e8e4", shirt: "#7c9a92", skin: "#c98d68", hair: "#4b3026", style: 15 },
  { id: "f7", name: "هنا", group: "بناتي", bg: "#f4ecd7", shirt: "#d6ab6f", skin: "#f6d3b6", hair: "#c58a4b", style: 16 },
  { id: "f8", name: "ريم", group: "بناتي", bg: "#e7e3d5", shirt: "#9a9b74", skin: "#a97456", hair: "#241c1a", style: 17 },
  { id: "f9", name: "لين", group: "بناتي", bg: "#e9e0ec", shirt: "#9b8bb0", skin: "#e7b795", hair: "#6b4a3a", style: 18 },
  { id: "f10", name: "جودي", group: "بناتي", bg: "#e3ece6", shirt: "#87ab90", skin: "#8c5c43", hair: "#2a201c", style: 19 },
] as const;
export type AvatarId = (typeof avatars)[number]["id"];
export const isAvatar = (value: unknown): value is AvatarId => avatars.some((item) => item.id === value);
export const avatarInfo = (id: string) => avatars.find((item) => item.id === id) || avatars[0];
export type Profile = { id: string; name: string; email: string; avatar: string };
export const features = [
  { icon:"mic",title:"عارف يقولها بصراحة",text:"شخصية مش بس شكل! بتشجعك وتتفاعل مع نتيجتك." },
  { icon:"sparkles",title:"لحظة حقيقة… سينمائية",text:"عارف ولمعة على المسرح، ومشهد بيتغيّر حسب درجتك." },
  { icon:"sliders",title:"تحديك على مزاجك",text:"اختار من أكتر من ١٠٠ سؤال جاهز أو اكتب أسئلتك، واضبط الوقت والخصوصية." },
  { icon:"trophy",title:"لكل شلّة استوديو",text:"منصة فائزين، تحليل للأسئلة، وبطاقة ستوري من تصميمك." },
  { icon:"share",title:"اللمة تبدأبلينك",text:"لينك بمعاينة خاصة باسمك، ورسالة جاهزة تتبعت للشلة." },
  { icon:"shield",title:"النتائج على اختيارك",text:"خلي ترتيب التحدي خاص، وشارك بطاقة من غير أسماء لو حابب." },
];
export const allFeatures = ["تحدي باسمك","+١٠٠ سؤال جاهز في ١٠ تصنيفات","اختيار عشوائي للأسئلة","أسئلة من تأليفك","تغيير ترتيب الأسئلة","حفظ المسودة تلقائيًا","مؤقت اختياري","مشهد نتيجة بشخصيتين","إعلان صوتي حسب جهازك","احتفالات وحركات","بطاقة نتيجة المشارك","وضع سكرين شوت لصاحب التحدي","تصدير ترتيب مربع أو ستوري","إخفاء أسماء المشاركين في الصورة","تحليل لكل سؤال","تفاصيل إجابة كل صاحب","الإجابات الغلط لصاحب التحدي بس","اختيار من ٢٠ أفاتار (١٠ شبابي + ١٠ بناتي)","حساب اختياري","تحديات الحساب عبر الأجهزة","نسخ رابط التحدي","مشاركة متعددة المنصات","بطاقة معاينة باسم المنشئ","كود دخول قصير","QR للدعوة","ترتيب مستقل لكل تحدي","ترتيب عام أو خاص","صلاحية للتحدي","سجل تحدياتك","تحكم في الصوت","تقليل الحركة","تثبيت كتطبيق","إشعارات بإذن المستخدم","تنقل بلوحة المفاتيح","إيقاف تحديك","اقتراحات وشكاوى"];
export function arabicNumber(n: number) { return n.toLocaleString("ar-EG"); }
export function resultTitle(percent: number) { return percent >= 80 ? "صاحب العمر!" : percent >= 50 ? "عارفك… بس مش أوي!" : "لسه فيه حكايات تتحكى"; }
export function normalizeChallengeId(value: string) { const id = value.toUpperCase(); return /^[A-F0-9]{7,10}$/.test(id) ? id : ""; }
