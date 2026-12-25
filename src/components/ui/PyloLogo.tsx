import React from "react";

interface PyloLogoProps {
  size?: number;
  className?: string;
}

/** A snake curled into the letter P. Made for dark backgrounds; the same drawing is in app/icon.svg. */
export function PyloLogo({ size = 40, className = "" }: PyloLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M17 56V22A10 10 0 0 1 27 12H40A14 14 0 0 1 40 40H37" stroke="#FFC933" strokeWidth="12" />
      <path d="M31 40H27M27 40L24.5 37.5M27 40L24.5 42.5" stroke="#FF7A9C" strokeWidth="2" />
      <circle cx="38" cy="38.5" r="2.4" fill="#10293A" />
    </svg>
  );
}
