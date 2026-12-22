"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, BookOpen, Code2, ShieldCheck, Palette } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

const navItems = [
  { href: "/map", label: "World Map", icon: Compass },
  { href: "/lesson/sample", label: "Lesson", icon: BookOpen },
  { href: "/studio", label: "Playground", icon: Code2 },
  { href: "/parent", label: "Parent", icon: ShieldCheck },
  { href: "/", label: "Kit", icon: Palette },
];

export function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur border-b-[2.5px] border-outline">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        <Link
          href="/map"
          className="inline-flex items-center gap-2 min-h-[44px] px-2 rounded-[var(--radius-sm)] font-display font-extrabold text-2xl tracking-tight text-ink shrink-0"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)] text-xl"
          >
            P
          </span>
          <span>Pylo</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1.5"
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
                className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-full font-display font-bold text-sm transition-colors ${
                  active
                    ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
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

      {/* Mobile navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t-2 border-outline-subtle bg-surface px-2 py-1.5 grid grid-cols-5 gap-1"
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
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-sm)] text-[11px] font-bold leading-tight px-1 ${
                active
                  ? "bg-primary text-primary-fg border-2 border-outline"
                  : "text-ink hover:bg-surface-alt border-2 border-transparent"
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" aria-hidden="true" />
              <span className="truncate max-w-full">{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
