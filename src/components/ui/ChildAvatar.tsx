import React from "react";

export const AVATAR_OPTIONS = [
  { id: "snow-leopard", label: "Pip Cub", bg: "#FEF0C7", accent: "#0D7A70" },
  { id: "markhor", label: "Markhor", bg: "#DCFCE7", accent: "#15803D" },
  { id: "falcon", label: "Falcon", bg: "#DFF3FF", accent: "#0284C7" },
  { id: "panda", label: "Red Panda", bg: "#FFEDD5", accent: "#C2410C" },
  { id: "robot", label: "Robo-Pip", bg: "#EDE9FE", accent: "#6D28D9" },
  { id: "astronaut", label: "Explorer", bg: "#FCE7F3", accent: "#BE185D" },
] as const;

interface ChildAvatarProps {
  avatarId: string;
  size?: number;
  className?: string;
}

export function ChildAvatar({
  avatarId,
  size = 64,
  className = "",
}: ChildAvatarProps) {
  const meta =
    AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      role="img"
      aria-label={`${meta.label} avatar`}
      className={`shrink-0 ${className}`}
    >
      <circle
        cx="40"
        cy="40"
        r="36"
        fill={meta.bg}
        stroke="#1E2436"
        strokeWidth="3.5"
      />

      {avatarId === "robot" ? (
        <>
          <line x1="40" y1="12" x2="40" y2="21" stroke="#1E2436" strokeWidth="3" strokeLinecap="round" />
          <circle cx="40" cy="11" r="4" fill="#F59E0B" stroke="#1E2436" strokeWidth="2.5" />
          <rect x="20" y="22" width="40" height="34" rx="10" fill="#FFFFFF" stroke="#1E2436" strokeWidth="3.2" />
          <rect x="26" y="30" width="28" height="14" rx="6" fill={meta.accent} stroke="#1E2436" strokeWidth="2.2" />
          <circle cx="34" cy="37" r="3" fill="#FFFFFF" />
          <circle cx="46" cy="37" r="3" fill="#FFFFFF" />
          <path d="M33 50 H47" stroke="#1E2436" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : avatarId === "markhor" ? (
        <>
          <path d="M27 25 C22 14, 15 16, 17 24" stroke="#92400E" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M53 25 C58 14, 65 16, 63 24" stroke="#92400E" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="40" cy="45" rx="20" ry="18" fill="#F5E6D3" stroke="#1E2436" strokeWidth="3.2" />
          <circle cx="33" cy="42" r="3.2" fill="#1E2436" />
          <circle cx="47" cy="42" r="3.2" fill="#1E2436" />
          <ellipse cx="40" cy="51" rx="6" ry="4" fill="#D6B595" stroke="#1E2436" strokeWidth="2" />
          <path d="M36 52 Q40 56 44 52" stroke="#1E2436" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      ) : avatarId === "falcon" ? (
        <>
          <circle cx="40" cy="43" r="20" fill="#FFFFFF" stroke="#1E2436" strokeWidth="3.2" />
          <path d="M22 36 Q40 20 58 36" fill={meta.accent} stroke="#1E2436" strokeWidth="3" />
          <circle cx="33" cy="42" r="3.2" fill="#1E2436" />
          <circle cx="47" cy="42" r="3.2" fill="#1E2436" />
          <path d="M35 48 L45 48 L40 56 Z" fill="#F59E0B" stroke="#1E2436" strokeWidth="2.4" strokeLinejoin="round" />
        </>
      ) : avatarId === "panda" ? (
        <>
          <circle cx="24" cy="26" r="8" fill="#EA580C" stroke="#1E2436" strokeWidth="3" />
          <circle cx="56" cy="26" r="8" fill="#EA580C" stroke="#1E2436" strokeWidth="3" />
          <ellipse cx="40" cy="45" rx="21" ry="18" fill="#FB923C" stroke="#1E2436" strokeWidth="3.2" />
          <ellipse cx="32" cy="48" rx="6" ry="5" fill="#FFFFFF" />
          <ellipse cx="48" cy="48" rx="6" ry="5" fill="#FFFFFF" />
          <circle cx="33" cy="43" r="3.2" fill="#1E2436" />
          <circle cx="47" cy="43" r="3.2" fill="#1E2436" />
          <circle cx="40" cy="49" r="3" fill="#1E2436" />
        </>
      ) : avatarId === "astronaut" ? (
        <>
          <circle cx="40" cy="43" r="22" fill="#FFFFFF" stroke="#1E2436" strokeWidth="3.2" />
          <ellipse cx="40" cy="43" rx="15" ry="13" fill="#1E293B" stroke="#1E2436" strokeWidth="2.5" />
          <path d="M31 37 Q35 33 41 35" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="35" cy="44" r="2.6" fill="#FFFFFF" />
          <circle cx="45" cy="44" r="2.6" fill="#FFFFFF" />
          <path d="M36 50 Q40 53 44 50" stroke="#2DD4BF" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      ) : (
        /* snow-leopard (Pip Cub) */
        <>
          <circle cx="24" cy="27" r="8.5" fill="#F1F5F9" stroke="#1E2436" strokeWidth="3" />
          <circle cx="56" cy="27" r="8.5" fill="#F1F5F9" stroke="#1E2436" strokeWidth="3" />
          <ellipse cx="40" cy="45" rx="21" ry="18" fill="#FFFFFF" stroke="#1E2436" strokeWidth="3.2" />
          <circle cx="33" cy="33" r="2" fill="#94A3B8" />
          <circle cx="40" cy="31" r="2" fill="#94A3B8" />
          <circle cx="47" cy="33" r="2" fill="#94A3B8" />
          <circle cx="33" cy="44" r="3.2" fill="#1E2436" />
          <circle cx="47" cy="44" r="3.2" fill="#1E2436" />
          <path d="M37 49 L43 49 L40 52.5 Z" fill="#F472B6" stroke="#1E2436" strokeWidth="1.6" />
          <path d="M35 55 Q40 59 45 55" stroke="#1E2436" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}
