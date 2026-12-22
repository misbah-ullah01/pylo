"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 rounded-full bg-surface text-ink border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)] hover:bg-surface-alt active:translate-y-[2px] transition-transform cursor-pointer font-bold text-sm"
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-gold" aria-hidden="true" />
      ) : (
        <Moon className="w-5 h-5 text-primary" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
