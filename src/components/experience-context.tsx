"use client";
import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { defaultSettings, type SiteSettings, type Question, type Leader, type Profile } from "@/lib/data";
import { api, readLocal, writeLocal } from "@/lib/client";
import { Icon } from "./icon";
type SiteData = { settings: SiteSettings; questions: Question[]; leaders: Leader[]; stats: { challenges: number; players: number } };
type Panel = "create" | "join" | "history" | "account" | "feedback" | null;
type Experience = { profile: Profile | null; setProfile: (profile: Profile | null) => void; site: SiteData; loading: boolean; refresh: () => Promise<void>; panel: Panel; setPanel: (panel: Panel) => void; sound: boolean; toggleSound: () => void; reducedMotion: boolean; toggleMotion: () => void; toast: (text: string) => void; speak: (text: string) => void; talking: boolean; blip: () => void };
const Context = createContext<Experience | null>(null);
export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<SiteData>({ settings: defaultSettings, questions: [], leaders: [], stats: { challenges: 0, players: 0 } });
  const [profile, setProfile] = useState<Profile | null>(null);
  useEffect(() => { let alive = true; api<{profile:Profile|null}>("/api/account").then((data) => { if (alive) setProfile(data.profile); }).catch(() => {}); return () => { alive = false; }; }, []);
  const [loading, setLoading] = useState(true); const [panel, setPanel] = useState<Panel>(null);
  const [sound, setSound] = useState(true); const [reducedMotion, setReducedMotion] = useState(false);
  const [message, setMessage] = useState(""); const [talking, setTalking] = useState(false); const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const toast = useCallback((text: string) => { setMessage(text); if (toastTimer.current) clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setMessage(""), 4200); }, []);
  const refresh = useCallback(async () => { try { setSite(await api<SiteData>("/api/site")); } catch { /* The page stays usable; mutations display connection errors. */ } finally { setLoading(false); } }, []);
  useEffect(() => { void refresh(); setSound(readLocal("aref-sound", true)); const reduced = readLocal("aref-motion", window.matchMedia("(prefers-reduced-motion: reduce)").matches); setReducedMotion(reduced); document.documentElement.dataset.motion = reduced ? "reduced" : "full"; if ("speechSynthesis" in window) window.speechSynthesis.getVoices(); return () => { if (toastTimer.current) clearTimeout(toastTimer.current); }; }, [refresh]);
  const toggleSound = () => { const next = !sound; setSound(next); writeLocal("aref-sound", next); if (!next && "speechSynthesis" in window) { window.speechSynthesis.cancel(); setTalking(false); } toast(next ? "الصوت اشتغل. عارف عنده كلام كتير!" : "الصوت اتقفل. نستمتع بالهدوء."); };
  const toggleMotion = () => { const next = !reducedMotion; setReducedMotion(next); writeLocal("aref-motion", next); document.documentElement.dataset.motion = next ? "reduced" : "full"; toast(next ? "قللنا الحركة لراحتك." : "الحركات المرحة رجعت!"); };
  const speak = (text: string) => {
    if (!sound || !site.settings.voiceEnabled) { toast(text); return; }
    if (!("speechSynthesis" in window)) { toast("عارف بيقول: " + text); return; }
    const voices = window.speechSynthesis.getVoices(); const voice = voices.find((v) => v.lang.startsWith("ar"));
    if (!voice) { toast("عارف بيقول: " + text + " — الصوت العربي مش متاح على جهازك."); return; }
    window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "ar-EG"; utterance.voice = voice; utterance.rate = .9; utterance.pitch = 1.1;
    utterance.onstart = () => setTalking(true); utterance.onend = () => setTalking(false); utterance.onerror = () => { setTalking(false); toast(text); }; window.speechSynthesis.speak(utterance);
  };
  const blip = () => { if (!sound || !site.settings.soundEnabled) return; try { audio.current ??= new AudioContext(); const ctx = audio.current; void ctx.resume(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.type = "sine"; osc.frequency.setValueAtTime(520, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + .07); gain.gain.setValueAtTime(.035, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .11); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .12); } catch { /* Sound is optional. */ } };
  return <Context.Provider value={{ profile, setProfile, site, loading, refresh, panel, setPanel, sound, toggleSound, reducedMotion, toggleMotion, toast, speak, talking, blip }}>{children}<div className={`toast ${message ? "visible" : ""}`} role="status" aria-live="polite"><span className="toast-icon"><Icon name="check" size={17} /></span>{message}<button onClick={() => setMessage("")} aria-label="إغلاق التنبيه"><Icon name="x" size={16} /></button></div></Context.Provider>;
}
export function useExperience() { const context = useContext(Context); if (!context) throw new Error("ExperienceProvider is missing"); return context; }
