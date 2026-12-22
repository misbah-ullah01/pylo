import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  tone?: "default" | "alt" | "gold" | "info";
}

const toneClasses = {
  default: "bg-surface",
  alt: "bg-surface-alt",
  gold: "bg-gold-bg",
  info: "bg-info-bg",
};

export function Card({
  padded = true,
  tone = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-[var(--radius-lg)] border-[2.5px] border-outline shadow-[var(--shadow-chunky)] ${toneClasses[tone]} ${padded ? "p-5" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
