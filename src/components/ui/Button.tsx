import React from "react";

export type ButtonVariant =
  | "primary"
  | "warm"
  | "secondary"
  | "success"
  | "danger"
  | "ghost";

export type ButtonSize = "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-fg hover:bg-primary-hover border-[2.5px] border-outline storybook-btn",
  warm: "bg-warm text-warm-fg hover:bg-warm-hover border-[2.5px] border-outline storybook-btn",
  secondary:
    "bg-surface text-ink hover:bg-surface-alt border-[2.5px] border-outline storybook-btn",
  success:
    "bg-success text-success-fg hover:brightness-105 border-[2.5px] border-outline storybook-btn",
  danger:
    "bg-danger text-danger-fg hover:brightness-105 border-[2.5px] border-outline storybook-btn",
  ghost:
    "bg-transparent text-ink hover:bg-surface-alt border-2 border-transparent hover:border-outline-subtle transition-colors duration-[var(--duration-fast)]",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-[44px] min-w-[44px] px-4 py-2 text-base rounded-[var(--radius-md)]",
  lg: "min-h-[54px] min-w-[54px] px-6 py-3 text-lg rounded-[var(--radius-lg)]",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-display font-extrabold tracking-wide disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
