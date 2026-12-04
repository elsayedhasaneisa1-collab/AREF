import * as webpush from "web-push";
import { db } from "@/db";
import { pushSubscriptions, appKeys } from "@/db/schema";
import { eq, and } from "drizzle-orm";

type Vapid = { publicKey: string; privateKey: string };
let cached: Vapid | null | undefined;
async function vapid(): Promise<Vapid | null> {
  if (cached !== undefined) return cached;
  try {
    const [row] = await db.select().from(appKeys).where(eq(appKeys.id, 1)).limit(1);
    let keys = row ? { publicKey: row.vapidPublic, privateKey: row.vapidPrivate } : null;
    if (!keys) {
      const generated = webpush.generateVAPIDKeys();
      const [inserted] = await db.insert(appKeys).values({ id: 1, vapidPublic: generated.publicKey, vapidPrivate: generated.privateKey }).onConflictDoNothing().returning();
      keys = inserted ? { publicKey: inserted.vapidPublic, privateKey: inserted.vapidPrivate } : null;
      if (!keys) { const [again] = await db.select().from(appKeys).where(eq(appKeys.id, 1)).limit(1); keys = again ? { publicKey: again.vapidPublic, privateKey: again.vapidPrivate } : null; }
    }
    if (keys) webpush.setVapidDetails("mailto:aref@min-arefak.app", keys.publicKey, keys.privateKey);
    cached = keys; return keys;
  } catch (error) { console.error("Push keys unavailable", error instanceof Error ? error.message : "unknown"); cached = null; return null; }
}
export async function pushPublicKey() { return (await vapid())?.publicKey ?? null; }
type Payload = { title: string; body: string; url: string; tag?: string };
const hosts = ["fcm.googleapis.com", "android.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"];
async function sendTo(subs: { endpoint: string; p256dh: string; auth: string }[], payload: Payload) {
  if (!(await vapid()) || !subs.length) return;
  await Promise.all(subs.map(async (sub) => {
    try {
      const url = new URL(sub.endpoint);
      if (url.protocol !== "https:" || url.username || url.password || url.port || !(hosts.includes(url.hostname) || url.hostname.endsWith(".web.push.apple.com") || url.hostname.endsWith(".notify.windows.com"))) return;
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(payload), { TTL: 3600, timeout: 4200 });
    } catch (error) {
      const status = (error as { statusCode?: number })?.statusCode;
      if (status === 404 || status === 410) await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, sub.endpoint));
      else console.error("Push send failed", status || "network");
    }
  }));
}
export async function notifyAdmins(payload: Payload) {
  const subs = await db.select({ endpoint: pushSubscriptions.endpoint, p256dh: pushSubscriptions.p256dh, auth: pushSubscriptions.auth }).from(pushSubscriptions).where(eq(pushSubscriptions.role, "admin")).limit(200);
  await sendTo(subs, { tag: "admin", ...payload });
}
export async function notifyChallengeOwner(challengeId: string, payload: Payload) {
  const subs = await db.select({ endpoint: pushSubscriptions.endpoint, p256dh: pushSubscriptions.p256dh, auth: pushSubscriptions.auth }).from(pushSubscriptions).where(and(eq(pushSubscriptions.role, "owner"), eq(pushSubscriptions.challengeId, challengeId))).limit(100);
  await sendTo(subs, { tag: `owner-${challengeId}`, ...payload });
}
export async function notifyNewChallenge(ownerName: string, challengeId: string) {
  await notifyAdmins({ title: "تحدي جديد اتعمل! 🎉", body: `${ownerName} أنشأ تحدي جديد. ادخل شوف تفاصيله.`, url: "/admin", tag: `new-${challengeId}` });
}
export async function notifyNewAttempt(challengeId: string, challengeTitle: string, playerName: string, percent: number, ownerName: string) {
  const body = `${playerName} جاوب تحدي «${challengeTitle}» وطلع عارف ${ownerName} بنسبة ${percent}٪.`;
  await Promise.all([
    notifyChallengeOwner(challengeId, { title: "صاحبك جاوب تحديك! 🔔", body: "رد جديد وصل. افتح استوديو النتائج وشوف التفاصيل.", url: `/challenge/${challengeId}/results` }),
    notifyAdmins({ title: "إجابة جديدة على تحدّي", body, url: "/admin" })
  ]);
}
