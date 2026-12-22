import React from "react";

interface ProgressStarsProps {
  earned: 0 | 1 | 2 | 3;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizePx = {
  sm: 22,
  md: 30,
  lg: 38,
};

export function ProgressStars({
  earned,
  size = "md",
  className = "",
}: ProgressStarsProps) {
  const px = sizePx[size];

  return (
    <span
      role="img"
      aria-label={`${earned} out of 3 stars earned`}
      className={`inline-flex items-center gap-1 ${className}`}
    >
      {[1, 2, 3].map((starIndex) => {
        const filled = starIndex <= earned;
        return (
          <svg
            key={starIndex}
            width={px}
            height={px}
            viewBox="0 0 26 26"
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-[var(--duration-bouncy)] ease-[var(--ease-bouncy)] ${
              filled ? "scale-105 drop-shadow-[0_2px_0_rgba(30,36,54,0.35)]" : "opacity-80"
            }`}
          >
            <path
              d="M13 2.5L16.1 8.8L23 9.8L18 14.7L19.2 21.6L13 18.3L6.8 21.6L8 14.7L3 9.8L9.9 8.8L13 2.5Z"
              fill={filled ? "var(--accent-gold)" : "var(--bg-surface-alt)"}
              stroke="var(--border-chunky)"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {filled && (
              <path
                d="M13 5.2L14.9 9.2L18.5 9.8"
                stroke="#FFFBEB"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
                opacity="0.85"
              />
            )}
          </svg>
        );
      })}
    </span>
  );
}
