"use client";
import { useId } from "react";
export function Mascot({ className = "", talking = false, mood = "happy" }: { className?: string; talking?: boolean; mood?: "happy" | "thinking" | "surprised" }) {
  const id = useId().replace(/:/g, "");
  return <svg className={`mascot ${className} ${talking ? "is-talking" : ""}`} viewBox="0 0 470 440" fill="none" role="img" aria-label="عارف، شخصية خضراء مرحة بحذاء برتقالي">
    <defs><pattern id={`texture-${id}`} width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#39422a" opacity=".11" /></pattern></defs>
    <ellipse className="mascot-shadow" cx="231" cy="409" rx="112" ry="13" fill="#343c25" opacity=".10" />
    <g className="mascot-body">
      <g stroke="#283022" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M176 303c-8 33-12 54-4 70" strokeWidth="9" /><path d="M275 304c2 31 8 50 12 67" strokeWidth="9" />
        <g className="mascot-shoe-left"><path d="M171 362c-8-3-17 2-21 10l-13 14c-7 8-2 17 9 18l50 2c11 0 15-7 12-15l-9-28c-10-8-19-1-28-1Z" fill="#DF8853" /><path d="m137 394 71 4-2 9-65-1c-6-1-8-6-4-12Z" fill="#FFFDF6" /><path d="m163 373 17 3m-21 3 17 3m6-21 6 21" /></g>
        <g className="mascot-shoe-right"><path d="M275 362c-8 0-14 9-12 18l3 15c1 9 8 13 20 11l52-8c9-2 10-12 1-17l-28-12c-12-9-22-9-36-7Z" fill="#DF8853" /><path d="m266 393 74-8c6 6 4 13-4 15l-55 10c-9 0-14-4-15-17Z" fill="#FFFDF6" /><path d="m299 369-5 12m14-8-6 11m-23-21 3 20" /></g>
        <path className="mascot-arm-left" d="M131 215C92 245 58 226 51 194" strokeWidth="8" />
        <g className="mascot-hand"><path d="M50 200c-8-1-17-12-19-22l-8-16c-5-10 3-15 9-7l8 13-6-27c-2-10 8-13 11-3l8 25 1-30c0-10 10-10 11 0l1 29 8-18c4-9 13-5 10 4l-11 34c-4 13-12 20-23 18Z" fill="#FEFDF6" /><path d="M48 179c7-10 18-9 22 1" /></g>
        <path d="M331 207c33 9 43 36 34 61" strokeWidth="8" />
        <path d="M365 255c13 4 20 18 19 26-2 8-8 9-11 3-1 11-9 13-13 4-4 9-12 6-12-3-7 4-11-3-7-10l12-17c3-4 7-5 12-3Z" fill="#FEFDF6" />
        <path d="M117 178c-23-23-9-59 20-65-3-35 31-57 61-42 13-39 61-44 83-13 30-19 67 3 67 35 34 2 51 40 32 66 27 22 23 64-9 79 13 36-15 66-46 64-7 36-44 50-72 28-24 26-63 17-77-12-35 6-62-21-53-52-32-16-36-62-6-88Z" fill="#C3D771" />
        <path d="M117 178c-23-23-9-59 20-65-3-35 31-57 61-42 13-39 61-44 83-13 30-19 67 3 67 35 34 2 51 40 32 66 27 22 23 64-9 79 13 36-15 66-46 64-7 36-44 50-72 28-24 26-63 17-77-12-35 6-62-21-53-52-32-16-36-62-6-88Z" fill={`url(#texture-${id})`} stroke="none" />
        <path d="M141 130c-8 3-12 10-12 18M213 79c9-11 20-15 30-12m101 104c12 4 17 14 16 23" stroke="#EAF1BF" strokeWidth="5" />
        <g className="mascot-eyes"><ellipse cx="204" cy="164" rx="23" ry="32" transform="rotate(-6 204 164)" fill="#FFFDF6" /><ellipse cx="263" cy="160" rx="23" ry="32" transform="rotate(6 263 160)" fill="#FFFDF6" /><ellipse className="pupil" cx="211" cy={mood === "thinking" ? 150 : 167} rx="9" ry="15" fill="#283022" stroke="none" /><ellipse className="pupil" cx="269" cy={mood === "thinking" ? 147 : 163} rx="9" ry="15" fill="#283022" stroke="none" /><circle cx="214" cy="162" r="3" fill="white" stroke="none" /><circle cx="272" cy="158" r="3" fill="white" stroke="none" /></g>
        <path d="m185 119 21-7m45-4 21 3" strokeWidth="4" />
        <ellipse cx="170" cy="200" rx="13" ry="7" fill="#DF8853" stroke="none" opacity=".65" /><ellipse cx="294" cy="194" rx="13" ry="7" fill="#DF8853" stroke="none" opacity=".65" />
        {mood === "surprised" ? <ellipse cx="238" cy="218" rx="17" ry="22" fill="#283022" /> : <g className="mascot-mouth"><path d="M203 209c20 11 41 10 63-3-2 34-45 46-63 3Z" fill="#283022" /><path d="M213 214c14 3 28 1 42-4l-2 12c-13 6-28 5-36 0l-4-8Z" fill="#FFFDF6" stroke="none" /><path d="M226 239c5-9 16-13 25-9-6 8-17 12-25 9Z" fill="#DF8853" stroke="none" /></g>}
        <path d="m230 188 4 7-7 2" strokeWidth="2" />
        <path d="m179 270 10 3m-10 7 7 2m91-13 11-3m-7 13 10-4" stroke="#8A9E46" strokeWidth="2" />
      </g>
    </g>
  </svg>;
}
export function Cloud({ className = "" }: { className?: string }) { return <svg className={`cloud ${className}`} viewBox="0 0 180 80" fill="none" aria-hidden="true"><path d="M22 69C3 68 1 44 20 38c-3-23 28-37 44-20C74-8 113-1 118 24c24-10 44 7 42 23 23 0 25 23 4 24Z" fill="#FFFEF8" stroke="#D7DACB" strokeWidth="1.3" /><path d="M38 36c-1-9 5-16 13-16m80 20c7-2 14 2 14 8" stroke="#E8E9DC" strokeWidth="1.5" strokeLinecap="round" /></svg>; }
export function MiniFace({ variant = 0, className = "" }: { variant?: number; className?: string }) {
  const colors = ["#d6dfaa", "#ead3ba", "#d3d9c8", "#ecd8c9", "#e7dba6"];
  return <svg viewBox="0 0 56 56" className={`mini-face ${className}`} aria-hidden="true"><rect width="56" height="56" rx="28" fill={colors[variant % colors.length]} /><path d="M10 56c0-19 35-23 38 0" fill={variant % 2 ? "#5e6655" : "#a3b369"} /><ellipse cx="28" cy="27" rx="13" ry="16" fill={variant % 2 ? "#dca981" : "#f1c5a0"} /><path d={variant % 3 === 0 ? "M14 28C6 9 31 1 40 16l1 15-7-13-20 10Z" : variant % 3 === 1 ? "M14 24C10 4 42 7 42 23l-7-8c-2 8-13 9-21 9Z" : "M15 24C10 5 40 6 42 24l-9-6-7 4-8-5Z"} fill="#3b392f" /><circle cx="23" cy="28" r="1.5" fill="#38382d" /><circle cx="33" cy="28" r="1.5" fill="#38382d" /><path d="M24 35q4 4 8-1" stroke="#754c3c" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>;
}
