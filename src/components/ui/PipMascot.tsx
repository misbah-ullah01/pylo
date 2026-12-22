import React from "react";

export type PipExpression =
  | "happy"
  | "thinking"
  | "cheering"
  | "encouraging"
  | "curious";

interface PipMascotProps {
  expression?: PipExpression;
  size?: number;
  className?: string;
  animate?: boolean;
  label?: string;
}

const expressionLabels: Record<PipExpression, string> = {
  happy: "Pip the snow leopard cub smiling happily",
  thinking: "Pip the snow leopard cub thinking carefully",
  cheering: "Pip the snow leopard cub cheering with stars",
  encouraging: "Pip the snow leopard cub giving an encouraging smile",
  curious: "Pip the snow leopard cub looking curious",
};

export function PipMascot({
  expression = "happy",
  size = 96,
  className = "",
  animate = false,
  label,
}: PipMascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label={label ?? expressionLabels[expression]}
      className={`${animate ? "animate-pip-float" : ""} shrink-0 ${className}`}
    >
      {/* Background aura circle */}
      <circle
        cx="60"
        cy="62"
        r="50"
        fill={
          expression === "cheering"
            ? "#FEF3C7"
            : expression === "encouraging"
              ? "#E0F2FE"
              : "#F4EAD5"
        }
        stroke="#23293A"
        strokeWidth="3.5"
      />

      {/* Fluffy snow-leopard tail peeking on right */}
      <path
        d="M92 86 C106 82, 110 66, 98 58 C92 54, 86 60, 88 68"
        fill="#E5E9F0"
        stroke="#23293A"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="99" cy="65" r="2.5" fill="#7E8BA3" />

      {/* Left & Right round snow-leopard ears */}
      <circle
        cx="33"
        cy="34"
        r="13"
        fill="#EEF2F7"
        stroke="#23293A"
        strokeWidth="3.5"
      />
      <circle cx="33" cy="35" r="6.5" fill="#FBCFE8" />
      <circle
        cx="87"
        cy="34"
        r="13"
        fill="#EEF2F7"
        stroke="#23293A"
        strokeWidth="3.5"
      />
      <circle cx="87" cy="35" r="6.5" fill="#FBCFE8" />

      {/* Torso / Explorer scarf */}
      <path
        d="M34 94 C36 78, 84 78, 86 94 C78 104, 42 104, 34 94 Z"
        fill="#EEF2F7"
        stroke="#23293A"
        strokeWidth="3.5"
      />
      <path
        d="M37 82 C48 89, 72 89, 83 82 L85 90 C72 97, 48 97, 35 90 Z"
        fill="#0F766E"
        stroke="#23293A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Scarf tail */}
      <path
        d="M68 89 L76 102 L65 103 L61 91 Z"
        fill="#F59E0B"
        stroke="#23293A"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Head */}
      <ellipse
        cx="60"
        cy="58"
        rx="32"
        ry="28"
        fill="#F8FAFC"
        stroke="#23293A"
        strokeWidth="3.5"
      />

      {/* Snow leopard forehead spots */}
      <circle cx="48" cy="39" r="3" fill="#94A3B8" />
      <circle cx="60" cy="36" r="2.6" fill="#94A3B8" />
      <circle cx="72" cy="39" r="3" fill="#94A3B8" />
      <circle cx="37" cy="54" r="2.5" fill="#CBD5E1" />
      <circle cx="83" cy="54" r="2.5" fill="#CBD5E1" />

      {/* Rosy cheeks */}
      <ellipse cx="41" cy="64" rx="5" ry="3" fill="#FDA4AF" opacity="0.7" />
      <ellipse cx="79" cy="64" rx="5" ry="3" fill="#FDA4AF" opacity="0.7" />

      {/* Eyes per expression */}
      {expression === "cheering" ? (
        <>
          <path
            d="M42 56 Q48 49 54 56"
            stroke="#23293A"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M66 56 Q72 49 78 56"
            stroke="#23293A"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : expression === "thinking" ? (
        <>
          <circle cx="48" cy="55" r="5" fill="#23293A" />
          <circle cx="49.5" cy="53" r="1.8" fill="#FFFFFF" />
          <circle cx="72" cy="55" r="5" fill="#23293A" />
          <circle cx="73.5" cy="53" r="1.8" fill="#FFFFFF" />
          <path
            d="M42 47 L53 49"
            stroke="#23293A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M67 48 Q73 44 79 47"
            stroke="#23293A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      ) : expression === "encouraging" ? (
        <>
          <circle cx="48" cy="56" r="5" fill="#23293A" />
          <circle cx="46.5" cy="54" r="1.8" fill="#FFFFFF" />
          <circle cx="72" cy="56" r="5" fill="#23293A" />
          <circle cx="70.5" cy="54" r="1.8" fill="#FFFFFF" />
          <path
            d="M42 48 Q48 45 53 48"
            stroke="#23293A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M67 48 Q72 45 78 48"
            stroke="#23293A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      ) : expression === "curious" ? (
        <>
          <circle cx="48" cy="55" r="6" fill="#23293A" />
          <circle cx="46" cy="53" r="2.2" fill="#FFFFFF" />
          <circle cx="72" cy="55" r="6" fill="#23293A" />
          <circle cx="70" cy="53" r="2.2" fill="#FFFFFF" />
        </>
      ) : (
        /* happy */
        <>
          <circle cx="48" cy="55" r="5.2" fill="#23293A" />
          <circle cx="46.5" cy="53.2" r="2" fill="#FFFFFF" />
          <circle cx="72" cy="55" r="5.2" fill="#23293A" />
          <circle cx="70.5" cy="53.2" r="2" fill="#FFFFFF" />
        </>
      )}

      {/* Cute triangle nose */}
      <path
        d="M56 62 L64 62 L60 66.5 Z"
        fill="#F472B6"
        stroke="#23293A"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Mouth per expression */}
      {expression === "cheering" ? (
        <path
          d="M52 69 Q60 79 68 69 Z"
          fill="#FB7185"
          stroke="#23293A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      ) : expression === "thinking" ? (
        <path
          d="M55 71 Q60 69 65 71"
          stroke="#23293A"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
      ) : expression === "curious" ? (
        <circle
          cx="60"
          cy="71.5"
          r="3.2"
          fill="#FB7185"
          stroke="#23293A"
          strokeWidth="2.4"
        />
      ) : (
        <path
          d="M53 69 Q60 75 67 69"
          stroke="#23293A"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Expression props */}
      {expression === "cheering" && (
        <>
          {/* Raised paws + stars */}
          <circle
            cx="24"
            cy="78"
            r="7"
            fill="#F8FAFC"
            stroke="#23293A"
            strokeWidth="3"
          />
          <circle
            cx="96"
            cy="78"
            r="7"
            fill="#F8FAFC"
            stroke="#23293A"
            strokeWidth="3"
          />
          <path
            d="M22 22 L24.5 27 L30 27.5 L25.8 31 L27 36.5 L22 33.5 L17 36.5 L18.2 31 L14 27.5 L19.5 27 Z"
            fill="#F59E0B"
            stroke="#23293A"
            strokeWidth="1.8"
          />
          <path
            d="M99 18 L101 22 L105.5 22.5 L102 25.5 L103 30 L99 27.5 L95 30 L96 25.5 L92.5 22.5 L97 22 Z"
            fill="#F59E0B"
            stroke="#23293A"
            strokeWidth="1.8"
          />
        </>
      )}

      {expression === "thinking" && (
        <>
          <circle
            cx="42"
            cy="83"
            r="6.5"
            fill="#F8FAFC"
            stroke="#23293A"
            strokeWidth="3"
          />
          <text
            x="93"
            y="30"
            fill="#0F766E"
            stroke="#23293A"
            strokeWidth="1"
            fontSize="20"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            ?
          </text>
        </>
      )}

      {expression === "encouraging" && (
        <path
          d="M96 27 C96 23.5 91.5 22 90 25.5 C88.5 22 84 23.5 84 27 C84 31 90 34.5 90 34.5 C90 34.5 96 31 96 27 Z"
          fill="#FB7185"
          stroke="#23293A"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}
