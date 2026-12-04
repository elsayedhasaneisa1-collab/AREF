export async function api<T = Record<string, unknown>>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...options?.headers } });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "حصلت مشكلة صغيرة، جرّب تاني.");
  return data as T;
}
export function readLocal<T>(key: string, fallback: T): T { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; } }
export function writeLocal(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing can disable storage. */ } }
export type LocalChallenge = { id: string; ownerToken: string; title: string; ownerName: string; createdAt: string };
export function saveChallenge(challenge: Omit<LocalChallenge, "createdAt">) { const existing = readLocal<LocalChallenge[]>("aref-challenges", []); writeLocal("aref-challenges", [{ ...challenge, createdAt: new Date().toISOString() }, ...existing].slice(0, 50)); }
export async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) { try { await navigator.clipboard.writeText(text); return; } catch { /* Embedded previews and some browsers deny clipboard permission. */ } }
  const previous = document.activeElement as HTMLElement | null;
  const el = document.createElement("textarea"); el.value = text; el.setAttribute("readonly", ""); el.style.position = "fixed"; el.style.opacity = "0"; document.body.append(el); el.select(); el.setSelectionRange(0, text.length);
  let copied = false; try { copied = document.execCommand("copy"); } catch { /* Offer manual copying when both browser methods are blocked. */ } finally { el.remove(); previous?.focus(); }
  if (!copied) throw new Error("المتصفح مانع النسخ. اضغط على خانة الرابط وانسخه يدويًا.");
}
export async function downloadResult(name: string, owner: string, percent: number, title: string) {
  await document.fonts.ready;
  const canvas = document.createElement("canvas"); canvas.width = 1080; canvas.height = 1080; const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("جهازك لا يدعم تحميل الصورة.");
  ctx.fillStyle = "#faf9f2"; ctx.fillRect(0, 0, 1080, 1080);
  ctx.strokeStyle = "#d5dac6"; ctx.lineWidth = 3; ctx.strokeRect(40, 40, 1000, 1000);
  ctx.fillStyle = "#c3d771"; ctx.beginPath(); ctx.arc(540, 440, 205, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = "center"; ctx.direction = "rtl"; ctx.fillStyle = "#283022";
  ctx.font = 'bold 55px "Baloo", sans-serif'; ctx.fillText("مين عارفك؟", 540, 150);
  ctx.font = 'bold 145px "Baloo", sans-serif'; ctx.fillText(`${percent.toLocaleString("ar-EG")}٪`, 540, 490);
  ctx.font = 'bold 70px "Baloo", sans-serif'; ctx.fillText(title, 540, 740);
  ctx.font = '36px "Tajawal", sans-serif'; ctx.fillText(`${name} يعرف ${owner}… والنتيجة بتقول!`, 540, 820, 920);
  ctx.font = '30px "Tajawal", sans-serif'; ctx.fillText("الصحوبية مش بالكلام. جرّبوا التحدي!", 540, 940);
  const link = document.createElement("a"); link.download = "aref-result.png"; link.href = canvas.toDataURL("image/png"); link.click();
}
