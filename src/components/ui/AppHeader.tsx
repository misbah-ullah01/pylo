"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Code2,
  Compass,
  Home,
  LogOut,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { ChildAvatar } from "./ChildAvatar";
import { PyloLogo } from "./PyloLogo";
import { ThemeToggle } from "./ThemeToggle";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, authenticated, user, nextLessonId, signOut } = useSession();

  // B21: "Lessons" always opens the learner's actual next lesson!
  const lessonHref = `/lesson/${nextLessonId || "w01-l01"}`;

  const desktopNav = [
    { href: "/", label: "Home", icon: Home },
    { href: "/map", label: "World Map", icon: Compass },
    { href: "/dashboard", label: "Dashboard", icon: Award },
    { href: lessonHref, label: "Lessons", icon: BookOpen },
    { href: "/studio", label: "Playground", icon: Code2 },
  ];

  const mobileNav = [
    { href: "/", shortLabel: "Home", icon: Home },
    { href: "/map", shortLabel: "Map", icon: Compass },
    { href: "/dashboard", shortLabel: "Stats", icon: Award },
    { href: lessonHref, shortLabel: "Learn", icon: BookOpen },
    { href: "/studio", shortLabel: "Studio", icon: Code2 },
  ];

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname.startsWith(href.split("/").slice(0, 2).join("/"));

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-md border-b border-outline-subtle shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        <Link
          href={authenticated ? "/dashboard" : "/"}
          className="group inline-flex items-center gap-2.5 min-h-[44px] px-1.5 rounded-xl font-display font-extrabold text-2xl tracking-tight text-ink shrink-0"
        >
          <PyloLogo
            size={38}
            className="drop-shadow-[2px_2px_0px_var(--color-outline)] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-bouncy)] group-hover:-rotate-6 group-hover:scale-105"
          />
          <span>Pylo</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-surface border border-outline-subtle"
        >
          {desktopNav.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-full font-display font-extrabold text-sm transition-all ${
                  active
                    ? "bg-primary text-primary-fg shadow-sm"
                    : "text-ink hover:bg-surface-alt"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls — B22: Sign In is ALWAYS visible even on phone width! */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {loading ? (
            <div
              aria-hidden="true"
              className="w-20 h-10 rounded-full bg-surface-alt border border-outline-subtle animate-pulse"
            />
          ) : !authenticated || !user ? (
            <Link
              href="/signup"
              className="inline-flex items-center justify-center min-h-[42px] px-3.5 sm:px-4 rounded-full bg-warm text-warm-fg border-2 border-outline storybook-btn font-display font-extrabold text-xs sm:text-sm"
            >
              Sign In
            </Link>
          ) : (
            <>
              {/* Separate Parent Control Panel pill — ONLY for parents/admin */}
              {(user.role === "parent" || user.role === "admin") && (
                <Link
                  href="/parent"
                  className={`inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-full border-2 border-outline storybook-btn font-display font-extrabold text-xs sm:text-sm ${
                    pathname === "/parent"
                      ? "bg-primary text-primary-fg"
                      : "bg-surface text-ink"
                  }`}
                >
                  <Users className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Parent Panel</span>
                </Link>
              )}

              {/* Hidden Admin Dashboard pill — ONLY for admin account */}
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className={`inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-full border-2 border-outline storybook-btn font-display font-extrabold text-xs sm:text-sm ${
                    pathname === "/admin"
                      ? "bg-danger text-danger-fg"
                      : "bg-warm text-warm-fg"
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 min-h-[42px] pl-1.5 pr-3 rounded-full bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-xs sm:text-sm"
              >
                <ChildAvatar avatarId={user.avatar} size={28} />
                <span className="max-w-[90px] truncate hidden xs:inline sm:inline">
                  {user.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] min-w-[42px] px-2.5 sm:px-3 rounded-full bg-surface text-ink border-2 border-outline storybook-btn font-display font-extrabold text-xs sm:text-sm cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>

      {/* Mobile / Tablet navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-outline-subtle bg-surface/95 px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {mobileNav.map(({ href, shortLabel, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={shortLabel}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center min-h-[44px] min-w-[44px] rounded-xl text-xs font-extrabold leading-tight px-1 transition-all ${
                active
                  ? "bg-primary text-primary-fg shadow-xs"
                  : "text-ink hover:bg-surface-alt"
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
