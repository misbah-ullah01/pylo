import React from "react";

interface PyloLogoProps {
  size?: number;
  className?: string;
}

export function PyloLogo({ size = 40, className = "" }: PyloLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="16"
        fill="#0E7C7B"
        stroke="#1A2238"
        strokeWidth="4"
      />
      <path
        d="M18 10H46C50.4 10 54 13.6 54 18V20C54 15.6 50.4 12 46 12H18C13.6 12 10 15.6 10 20V18C10 13.6 13.6 10 18 10Z"
        fill="#2DD4BF"
        fillOpacity="0.35"
      />
      <path
        d="M21 48V18C21 16.9 21.9 16 23 16H35.5C42.4 16 47 20.1 47 26.2C47 32.3 42.4 36.4 35.5 36.4H28.5V48C28.5 49.1 27.6 50 26.5 50H23C21.9 50 21 49.1 21 48ZM28.5 22.5V29.9H34.8C37.9 29.9 39.8 28.4 39.8 26.2C39.8 24 37.9 22.5 34.8 22.5H28.5Z"
        fill="#FFF8EB"
        stroke="#1A2238"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle
        cx="43.5"
        cy="44.5"
        r="6.5"
        fill="#F59E0B"
        stroke="#1A2238"
        strokeWidth="2.5"
      />
      <circle cx="41.8" cy="42.8" r="1.8" fill="#FFF8EB" />
    </svg>
  );
}
