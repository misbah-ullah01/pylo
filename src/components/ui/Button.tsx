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
    "bg-primary text-primary-fg hover:bg-primary-hover border-[2.5px] border-outline shadow-[var(--shadow-chunky)]",
  warm: "bg-warm text-warm-fg hover:bg-warm-hover border-[2.5px] border-outline shadow-[var(--shadow-chunky)]",
  secondary:
    "bg-surface text-ink hover:bg-surface-alt border-[2.5px] border-outline shadow-[var(--shadow-chunky)]",
  success:
    "bg-success text-success-fg hover:opacity-95 border-[2.5px] border-outline shadow-[var(--shadow-chunky)]",
  danger:
    "bg-danger text-danger-fg hover:opacity-95 border-[2.5px] border-outline shadow-[var(--shadow-chunky)]",
  ghost:
    "bg-transparent text-ink hover:bg-surface-alt border-2 border-transparent hover:border-outline-subtle",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-[44px] min-w-[44px] px-4 py-2 text-base rounded-[var(--radius-md)]",
  lg: "min-h-[52px] min-w-[52px] px-6 py-3 text-lg rounded-[var(--radius-lg)]",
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
      className={`inline-flex items-center justify-center gap-2 font-display font-bold tracking-wide transition-transform duration-[var(--duration-fast)] active:translate-y-[2px] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
