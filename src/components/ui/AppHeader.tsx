"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, BookOpen, Code2, ShieldCheck, Palette } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

const navItems = [
  { href: "/map", label: "World Map", shortLabel: "Map", icon: Compass },
  { href: "/lesson/sample", label: "Lesson", shortLabel: "Lesson", icon: BookOpen },
  { href: "/studio", label: "Playground", shortLabel: "Studio", icon: Code2 },
  { href: "/parent", label: "Parent", shortLabel: "Parent", icon: ShieldCheck },
  { href: "/", label: "Design Kit", shortLabel: "Kit", icon: Palette },
];

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur-md border-b-[2.5px] border-outline">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        <Link
          href="/map"
          className="group inline-flex items-center gap-2.5 min-h-[44px] px-2 rounded-[var(--radius-sm)] font-display font-extrabold text-2xl tracking-tight text-ink shrink-0"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-primary text-primary-fg border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)] text-xl transition-transform duration-[var(--duration-fast)] ease-[var(--ease-bouncy)] group-hover:-rotate-6 group-hover:scale-105"
          >
            P
          </span>
          <span>Pylo</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1.5 p-1 rounded-full bg-surface/80 border-2 border-outline-subtle"
        >
          {navItems.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href.split("/").slice(0, 2).join("/"));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full font-display font-extrabold text-sm transition-all duration-[var(--duration-fast)] ease-[var(--ease-bouncy)] ${
                  active
                    ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)] -translate-y-[1px]"
                    : "text-ink hover:bg-surface-alt border-2 border-transparent"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
        </div>
      </div>

      {/* Mobile navigation bar — concise labels so zero text truncates at 360px */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t-2 border-outline-subtle bg-surface/95 px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {navItems.map(({ href, shortLabel, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname.startsWith(href.split("/").slice(0, 2).join("/"));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-sm)] text-xs font-extrabold leading-tight px-1 transition-all duration-[var(--duration-fast)] ${
                active
                  ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                  : "text-ink hover:bg-surface-alt border-2 border-transparent"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" aria-hidden="true" />
              <span>{shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
