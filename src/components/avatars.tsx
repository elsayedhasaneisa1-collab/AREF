"use client";
import { useId, useState } from "react";
import { avatars, avatarInfo } from "@/lib/data";
import { Icon } from "./icon";

type AvatarStyle = {
  backHair?: React.ReactNode;
  frontHair?: React.ReactNode;
  hijabBack?: string;
  hijabFront?: string;
  hijabUnder?: string;
  beard?: "full" | "stubble" | "goatee";
  glasses?: "round" | "rect";
  cap?: string;
  beanie?: string;
  headphones?: boolean;
  earrings?: "hoop" | "stud" | "single";
  headband?: string;
  clip?: string;
  outfit: "crew" | "hoodie" | "collar" | "turtleneck" | "vneck";
  smile: "grin" | "warm" | "smirk";
  lashes?: boolean;
};

const INK = "#283022";

const portraitConfigs: Record<number, AvatarStyle> = {
  // 10 شبابي
  0: {
    outfit: "crew", smile: "grin",
    frontHair: (
      <>
        <path d="M26 42c0-17 11-26 25-26 14 0 24 8 24 24l-4 5c-1-10-6-15-15-17-9 4-19 5-25 14Z" />
        <path d="M31 24c8-5 19-6 27-2" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  1: {
    outfit: "hoodie", smile: "warm", beard: "full",
    frontHair: (
      <path d="M26 43c-3-6 0-13 5-16 0-7 7-12 14-11 4-5 13-5 18 0 7-1 13 5 12 12 4 4 4 11 0 15l-4-2c1-7-4-12-10-12-4 2-12 2-18 1-7 0-12 5-13 13Z" />
    ),
  },
  2: {
    outfit: "collar", smile: "warm", glasses: "round",
    frontHair: (
      <>
        <path d="M26 43c0-16 9-27 24-27 15 0 24 10 24 26l-4 1c-1-9-6-14-12-15-5 4-15 6-26 6-3 3-4 6-4 9Z" />
        <path d="M36 22c7-3 15-3 22 0" fill="none" stroke="#fff" strokeOpacity=".15" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  3: {
    outfit: "crew", smile: "grin", cap: "#7f8f4e",
    frontHair: <path d="M27 42c0-6 3-10 6-12h34c3 2 6 6 6 12l-4 1c-1-5-4-8-9-9H40c-5 1-8 4-9 9Z" />,
  },
  4: {
    outfit: "hoodie", smile: "smirk", headphones: true,
    frontHair: (
      <path d="M25 41c-4-7 0-16 7-19 3-7 13-10 21-8 8-2 17 2 19 10 6 4 7 13 2 18l-4-2c1-6-4-11-11-11-6 2-14 2-20 0-7 0-11 5-11 12Z" />
    ),
  },
  5: {
    outfit: "vneck", smile: "grin", beard: "stubble",
    frontHair: (
      <path d="M26 43c-1-16 10-27 24-27 15 0 24 10 24 26l-4 2c-1-7-5-13-10-15l-4 5-5-6-6 6-5-5c-6 2-10 8-10 14Z" />
    ),
  },
  6: {
    outfit: "turtleneck", smile: "warm", beard: "full",
    frontHair: (
      <>
        <path d="M27 43c-1-15 7-24 18-26 7-4 19-3 25 5 5 5 6 13 4 21l-4 1c0-9-5-15-14-16-8 1-17 0-23 7-2 3-3 6-3 8Z" />
        <path d="M39 20c8-4 17-3 23 2" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  7: {
    outfit: "collar", smile: "warm", glasses: "rect",
    frontHair: (
      <path d="M25 43c-2-14 7-26 21-27 6-3 16-2 22 4 6 4 9 12 7 23l-4 1c0-8-4-14-10-16-4 5-13 6-22 4-6 1-10 5-10 11Z" />
    ),
  },
  8: {
    outfit: "crew", smile: "grin", beanie: "#586d42", beard: "goatee",
    frontHair: <path d="M27 42c0-6 3-10 6-12h34c3 2 6 6 6 12l-4 1c-1-5-4-8-9-9H40c-5 1-8 4-9 9Z" />,
  },
  9: {
    outfit: "hoodie", smile: "smirk", earrings: "single",
    frontHair: (
      <>
        <path d="M26 43c0-15 10-26 25-26 14 0 24 9 23 25l-4 1c-1-8-6-13-13-14-4 5-12 7-21 5-4 2-6 5-7 9Z" />
        <path d="M34 24c7-4 16-5 24-1" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },

  // 10 بناتي
  10: {
    outfit: "vneck", smile: "warm", earrings: "hoop", lashes: true,
    backHair: <path d="M20 46c-1-20 12-32 30-32s31 12 30 32c1 14 3 27 2 40H18c-1-13 1-26 2-40Z" />,
    frontHair: (
      <>
        <path d="M24 46c0-18 11-30 26-30s26 12 26 30c-4-4-7-10-10-16-6 6-15 8-22 6-6 2-12 6-16 12Z" />
        <path d="M35 23c8-4 18-4 26 0" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  11: {
    outfit: "crew", smile: "warm", lashes: true,
    hijabBack: "#7a9259", hijabFront: "#8ca46a", hijabUnder: "#f5efe0",
  },
  12: {
    outfit: "vneck", smile: "grin", earrings: "hoop", lashes: true,
    backHair: (
      <path d="M16 44c-5-9-2-21 7-25 4-9 17-12 27-9 10-3 23 0 27 9 9 4 12 16 7 25 5 9 2 20-7 24-3 8-12 12-27 12s-24-4-27-12c-9-4-12-15-7-24Z" />
    ),
    frontHair: (
      <path d="M24 44c0-16 11-27 26-27s26 11 26 27l-5 1c-1-9-7-15-15-16-4 3-10 4-15 2-8 1-13 7-13 14Z" />
    ),
  },
  13: {
    outfit: "turtleneck", smile: "warm", glasses: "round", clip: "#df8853", lashes: true,
    backHair: <path d="M20 44c0-18 12-30 30-30s30 12 30 30c1 12-2 22-7 27H27c-5-5-8-15-7-27Z" />,
    frontHair: (
      <path d="M24 45c0-17 11-29 26-29s26 12 26 29l-5 1c-2-10-8-16-17-17-6 5-14 7-22 6-3 3-4 6-5 10Z" />
    ),
  },
  14: {
    outfit: "collar", smile: "warm", earrings: "stud", lashes: true,
    backHair: (
      <>
        <circle cx="50" cy="14" r="11" />
        <path d="M22 45c0-18 12-29 28-29s28 11 28 29l-3 12H25Z" />
      </>
    ),
    frontHair: (
      <>
        <path d="M25 44c0-16 11-27 25-27s25 11 25 27l-4 1c-2-9-8-15-16-16-4 4-11 4-15 0-8 1-13 7-14 15Z" />
        <path d="M40 16c6-3 14-3 20 0" fill="none" stroke="#d9a07e" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  15: {
    outfit: "crew", smile: "warm", glasses: "round", lashes: true,
    hijabBack: "#5d7e76", hijabFront: "#72948b", hijabUnder: "#f7f2e5",
  },
  16: {
    outfit: "vneck", smile: "grin", headband: "#e4be6c", earrings: "stud", lashes: true,
    backHair: <path d="M19 45c-1-19 12-31 31-31s32 12 31 31c1 14 2 27 0 39H19c-2-12-1-25 0-39Z" />,
    frontHair: (
      <path d="M24 46c0-18 11-29 26-29s26 11 26 29l-5 1c-2-10-8-17-18-18-5 4-10 4-15 0-8 2-12 8-13 17Z" />
    ),
  },
  17: {
    outfit: "crew", smile: "grin", lashes: true,
    backHair: (
      <>
        <path d="M21 44c0-18 12-30 29-30s29 12 29 30l-3 14H24Z" />
        <path d="M26 57c-4 7-4 17 0 25m48-25c4 7 4 17 0 25" fill="none" stroke="currentColor" strokeWidth="8.5" strokeLinecap="round" />
        <circle cx="26" cy="79" r="3" fill="#df8853" />
        <circle cx="74" cy="79" r="3" fill="#df8853" />
      </>
    ),
    frontHair: (
      <path d="M25 45c0-17 11-29 25-29s25 12 25 29l-4 1c-2-10-8-16-17-17-5 4-9 4-14 0-8 1-13 7-14 16Z" />
    ),
  },
  18: {
    outfit: "crew", smile: "warm", lashes: true,
    hijabBack: "#837299", hijabFront: "#9a89b0", hijabUnder: "#f5f0ea",
  },
  19: {
    outfit: "turtleneck", smile: "grin", earrings: "hoop", clip: "#c3d771", lashes: true,
    backHair: (
      <path d="M18 46c-3-10 1-22 10-27 5-7 16-9 22-7 6-2 17 0 22 7 9 5 13 17 10 27 2 9-1 18-8 23H26c-7-5-10-14-8-23Z" />
    ),
    frontHair: (
      <path d="M25 44c0-16 10-27 25-27s25 11 25 27l-5 1c-1-9-7-14-14-15-5 4-11 4-16 0-7 1-12 6-13 14Z" />
    ),
  },
};

export function Avatar({ id, size = 44, className = "" }: { id: string; size?: number; className?: string }) {
  const item = avatarInfo(id);
  const maskId = useId();
  const cfg = portraitConfigs[item.style] ?? portraitConfigs[0];
  const isHijab = Boolean(cfg.hijabFront);

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 100 100" className={`player-avatar ${className}`}>
      <defs>
        <clipPath id={maskId}>
          <circle cx="50" cy="50" r="48.5" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${maskId})`}>
        {/* Soft editorial backdrop with subtle organic light shape */}
        <rect width="100" height="100" fill={item.bg} />
        <circle cx="80" cy="18" r="24" fill="#ffffff" opacity=".28" />
        <circle cx="16" cy="84" r="20" fill={item.shirt} opacity=".14" />

        {/* Back hair or Hijab back layer */}
        {isHijab && cfg.hijabBack && (
          <path d="M18 48c0-20 13-34 32-34s32 14 32 34c1 18 4 36 6 52H12c2-16 5-34 6-52Z" fill={cfg.hijabBack} stroke={INK} strokeWidth="2.2" />
        )}
        {!isHijab && cfg.backHair && (
          <g fill={item.hair} color={item.hair} stroke={INK} strokeWidth="2" strokeLinejoin="round">
            {cfg.backHair}
          </g>
        )}

        {/* Shoulders & tailored outfit */}
        <g stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M12 102c3-23 18-32 38-32s35 9 38 32Z" fill={item.shirt} />
          {/* Subtle shoulder highlight */}
          <path d="M22 86c7-7 16-10 28-10s21 3 28 10" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2.5" strokeLinecap="round" />

          {/* Outfit necklines */}
          {cfg.outfit === "crew" && (
            <path d="M39 71c3 6 19 6 22 0" fill="none" stroke="#fffef8" strokeWidth="3.2" strokeLinecap="round" />
          )}
          {cfg.outfit === "vneck" && (
            <path d="M39 70l11 14 11-14" fill="#fffef8" stroke={INK} strokeWidth="1.8" />
          )}
          {cfg.outfit === "turtleneck" && (
            <rect x="39" y="64" width="22" height="12" rx="4" fill={item.shirt} stroke={INK} strokeWidth="2" />
          )}
          {cfg.outfit === "collar" && (
            <>
              <path d="M39 70l-6 10 12 3 5-8Z" fill="#fffef8" stroke={INK} strokeWidth="1.8" />
              <path d="M61 70l6 10-12 3-5-8Z" fill="#fffef8" stroke={INK} strokeWidth="1.8" />
            </>
          )}
          {cfg.outfit === "hoodie" && (
            <>
              <path d="M37 71c4 7 22 7 26 0" fill="none" stroke={INK} strokeWidth="2" />
              <path d="M44 76v14m12-14v14" fill="none" stroke="#fffef8" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}
        </g>

        {/* Neck + chin shadow */}
        {!isHijab && (
          <>
            <path d="M42 61v13c0 4 16 4 16 0V61Z" fill={item.skin} stroke={INK} strokeWidth="2" />
            <path d="M42 63c4 4 12 4 16 0v4c-4 3-12 3-16 0Z" fill="#000" opacity=".11" />
          </>
        )}

        {/* Ears (hidden under hijab) */}
        {!isHijab && (
          <g fill={item.skin} stroke={INK} strokeWidth="2">
            <circle cx="28" cy="49" r="5.2" />
            <circle cx="72" cy="49" r="5.2" />
          </g>
        )}

        {/* Earrings */}
        {!isHijab && cfg.earrings === "hoop" && (
          <g fill="none" stroke="#e4b75c" strokeWidth="2.2">
            <circle cx="27.5" cy="56" r="3.4" />
            <circle cx="72.5" cy="56" r="3.4" />
          </g>
        )}
        {!isHijab && cfg.earrings === "stud" && (
          <g fill="#ebd07a" stroke={INK} strokeWidth="1">
            <circle cx="27.5" cy="53.5" r="2.1" />
            <circle cx="72.5" cy="53.5" r="2.1" />
          </g>
        )}
        {!isHijab && cfg.earrings === "single" && (
          <circle cx="27.5" cy="53.5" r="2" fill="#e5e8df" stroke={INK} strokeWidth="1" />
        )}

        {/* Face shape */}
        <rect x="29" y="24" width="42" height="44" rx="20.5" fill={item.skin} stroke={INK} strokeWidth="2.2" />

        {/* Warm rosy cheeks */}
        <ellipse cx="37" cy="52" rx="4.6" ry="2.6" fill="#df8853" opacity=".32" />
        <ellipse cx="63" cy="52" rx="4.6" ry="2.6" fill="#df8853" opacity=".32" />

        {/* Subtle nose */}
        <path d="M49.5 46.5c-.6 2.5-.2 4.2 1.8 4.4" fill="none" stroke="#8b5a42" strokeOpacity=".55" strokeWidth="1.8" strokeLinecap="round" />

        {/* Beard / stubble styles */}
        {cfg.beard === "full" && (
          <path d="M30 51c0 12 8 18 20 18s20-6 20-18l-4 1c-1 7-6 11-16 11s-15-4-16-11Z" fill={item.hair} opacity=".88" />
        )}
        {cfg.beard === "stubble" && (
          <path d="M31 53c1 10 8 15 19 15s18-5 19-15c-3 7-9 10-19 10s-16-3-19-10Z" fill={item.hair} opacity=".28" />
        )}
        {cfg.beard === "goatee" && (
          <path d="M43 60c2 5 12 5 14 0 0 6-3 8-7 8s-7-2-7-8Z" fill={item.hair} opacity=".85" />
        )}

        {/* Expressive eyes with whites & catchlights */}
        <g>
          {/* Eyebrows */}
          <path d="M36 39.5c2.5-2 6-2 8.5-.5M55.5 39c2.5-1.5 6-1.5 8.5.5" fill="none" stroke={item.hair} strokeWidth="2.3" strokeLinecap="round" />
          {/* Left eye */}
          <ellipse cx="40.5" cy="45.5" rx="3.4" ry="4" fill="#fffef8" stroke={INK} strokeWidth="1.3" />
          <circle cx="41" cy="45.8" r="2.1" fill={INK} />
          <circle cx="41.8" cy="44.7" r=".8" fill="#fff" />
          {/* Right eye */}
          <ellipse cx="59.5" cy="45.5" rx="3.4" ry="4" fill="#fffef8" stroke={INK} strokeWidth="1.3" />
          <circle cx="59" cy="45.8" r="2.1" fill={INK} />
          <circle cx="59.8" cy="44.7" r=".8" fill="#fff" />
          {/* Optional soft lashes */}
          {cfg.lashes && (
            <path d="M36.8 43.2l-2-1.4m28.4 1.4l2-1.4" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          )}
        </g>

        {/* Mouth / Smile */}
        {cfg.smile === "grin" && (
          <path d="M42.5 55.5c4.5 5.2 10.5 5.2 15 0Z" fill="#fffef8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        )}
        {cfg.smile === "warm" && (
          <path d="M43 56c4.2 4 9.8 4 14 0" fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
        )}
        {cfg.smile === "smirk" && (
          <path d="M44 56.8c4.5 2.4 9.2 1.4 12.8-1.4" fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
        )}

        {/* Front hair or Hijab drape framing face cleanly */}
        {isHijab && cfg.hijabFront && (
          <g stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
            {/* Soft inner undercap */}
            <path d="M30 38c3-11 11-16 20-16s17 5 20 16c-5-5-12-7-20-7s-15 2-20 7Z" fill={cfg.hijabUnder || "#f5efe0"} />
            {/* Hijab frame & flowing drape over shoulders */}
            <path
              d="M50 15c-18 0-30 13-30 32 0 14 2 28 3 41 7 5 16 7 27 7s20-2 27-7c1-13 3-27 3-41 0-19-12-32-30-32Zm0 13c11 0 19 8 19 20 0 12-8 20-19 20s-19-8-19-20c0-12 8-20 19-20Z"
              fill={cfg.hijabFront}
              fillRule="evenodd"
            />
            {/* Soft drape fold line */}
            <path d="M27 72c12 8 34 8 46 0" fill="none" stroke="#fff" strokeOpacity=".26" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M31 65c8 9 30 9 38 0" fill="none" stroke={INK} strokeOpacity=".22" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        )}

        {!isHijab && cfg.frontHair && (
          <g fill={item.hair} stroke={INK} strokeWidth="2" strokeLinejoin="round">
            {cfg.frontHair}
          </g>
        )}

        {/* Headband */}
        {cfg.headband && (
          <path d="M28 33c7-11 37-11 44 0" fill="none" stroke={cfg.headband} strokeWidth="4.2" strokeLinecap="round" />
        )}

        {/* Hair clip */}
        {cfg.clip && (
          <g transform="translate(65 32) rotate(18)">
            <rect x="-5" y="-2.2" width="10" height="4.4" rx="2.2" fill={cfg.clip} stroke={INK} strokeWidth="1.4" />
          </g>
        )}

        {/* Sporty baseball cap with side peak */}
        {cfg.cap && (
          <g stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
            <circle cx="50" cy="14" r="2.6" fill="#df8853" />
            <path d="M25 36c1-14 11-21 25-21s24 7 25 21Z" fill={cfg.cap} />
            <path d="M25 35c14-3 36-3 56 1 3 1 3 5-2 5-14-2-35-2-54-1Z" fill={cfg.cap} />
            <path d="M40 20c6-3 14-3 20 0" fill="none" stroke="#fff" strokeOpacity=".24" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {/* Cozy ribbed beanie */}
        {cfg.beanie && (
          <g stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
            <path d="M26 36c0-14 10-23 24-23s24 9 24 23Z" fill={cfg.beanie} />
            <rect x="24" y="30" width="52" height="8" rx="4" fill={cfg.beanie} />
            <path d="M35 31v6m10-6v6m10-6v6m10-6v6" fill="none" stroke={INK} strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}

        {/* Studio headphones */}
        {cfg.headphones && (
          <g stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
            <path d="M24 46c0-18 11-29 26-29s26 11 26 29" fill="none" stroke="#394431" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="20" y="42" width="7" height="15" rx="3.5" fill="#df8853" />
            <rect x="73" y="42" width="7" height="15" rx="3.5" fill="#df8853" />
          </g>
        )}

        {/* Glasses (always crisp over face) */}
        {cfg.glasses === "round" && (
          <g fill="#ffffff28" stroke="#343d2b" strokeWidth="2.2" strokeLinejoin="round">
            <circle cx="40.5" cy="45.5" r="7.2" />
            <circle cx="59.5" cy="45.5" r="7.2" />
            <path d="M47.7 45.5h4.6M29 44.5l4.3 1M71 44.5l-4.3 1" fill="none" strokeLinecap="round" />
          </g>
        )}
        {cfg.glasses === "rect" && (
          <g fill="#ffffff26" stroke="#343d2b" strokeWidth="2.2" strokeLinejoin="round">
            <rect x="32.5" y="40.5" width="15" height="10" rx="3.2" />
            <rect x="52.5" y="40.5" width="15" height="10" rx="3.2" />
            <path d="M47.5 45h5M29 44l3.5.8M71 44l-3.5.8" fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* Clean outer portrait frame */}
      <circle cx="50" cy="50" r="48.5" stroke={INK} strokeOpacity=".16" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export function AvatarPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [group, setGroup] = useState<"شبابي" | "بناتي">(avatarInfo(value).group as "شبابي" | "بناتي");
  const id = useId();
  return (
    <fieldset className="avatar-picker">
      <legend>اختار أفاتارك</legend>
      <div className="avatar-tabs" aria-label="اختيار المجموعة">
        {(["شبابي", "بناتي"] as const).map((item) => (
          <button
            type="button"
            key={item}
            aria-pressed={item === group}
            className={item === group ? "selected" : ""}
            onClick={() => setGroup(item)}
          >
            {item} <b>{avatars.filter((a) => a.group === item).length}</b>
          </button>
        ))}
      </div>
      <div className="avatar-options" aria-label="الأفاتارات">
        {avatars
          .filter((item) => item.group === group)
          .map((item) => (
            <label key={item.id} className={value === item.id ? "chosen" : ""}>
              <input
                type="radio"
                name={id}
                checked={value === item.id}
                value={item.id}
                onChange={() => onChange(item.id)}
              />
              <Avatar id={item.id} size={52} />
              <span>{item.name}</span>
              {value === item.id && (
                <i>
                  <Icon name="check" size={10} />
                </i>
              )}
            </label>
          ))}
      </div>
    </fieldset>
  );
}
