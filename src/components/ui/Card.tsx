import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  interactive?: boolean;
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
  interactive = false,
  tone = "default",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`storybook-card ${interactive ? "storybook-card-interactive" : ""} ${toneClasses[tone]} ${padded ? "p-5 sm:p-6" : ""} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
