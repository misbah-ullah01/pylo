import React from "react";

interface ProgressStarsProps {
  earned: 0 | 1 | 2 | 3;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizePx = {
  sm: 20,
  md: 28,
  lg: 36,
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
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M12 2.5L14.9 8.4L21.4 9.3L16.7 13.9L17.8 20.4L12 17.3L6.2 20.4L7.3 13.9L2.6 9.3L9.1 8.4L12 2.5Z"
              fill={filled ? "var(--accent-gold)" : "var(--bg-surface-alt)"}
              stroke="var(--border-chunky)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </span>
  );
}
