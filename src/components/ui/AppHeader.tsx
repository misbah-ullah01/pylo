"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Code2,
  Compass,
  Home,
  Lock,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ChildAvatar } from "./ChildAvatar";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderSession {
  authenticated: boolean;
  parentGateUnlocked: boolean;
  activeChild: {
    id: string;
    nickname: string;
    avatar: string;
    grade: number;
  } | null;
}

const desktopNav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/map", label: "World Map", icon: Compass },
  { href: "/dashboard", label: "Dashboard", icon: Award },
  { href: "/lesson/w01-l01", label: "Lessons", icon: BookOpen },
  { href: "/studio", label: "Playground", icon: Code2 },
  { href: "/profiles", label: "Profiles", icon: Users },
];

const mobileNav = [
  { href: "/map", shortLabel: "Map", icon: Compass },
  { href: "/dashboard", shortLabel: "Stats", icon: Award },
  { href: "/lesson/w01-l01", shortLabel: "Learn", icon: BookOpen },
  { href: "/studio", shortLabel: "Studio", icon: Code2 },
  { href: "/profiles", shortLabel: "Family", icon: Users },
];

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<HeaderSession>({
    authenticated: false,
    parentGateUnlocked: false,
    activeChild: null,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) {
          setSession({
            authenticated: Boolean(data.authenticated),
            parentGateUnlocked: Boolean(data.parentGateUnlocked),
            activeChild: data.activeChild ?? null,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname.startsWith(href.split("/").slice(0, 2).join("/"));

  const handleSignOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setSession({
      authenticated: false,
      parentGateUnlocked: false,
      activeChild: null,
    });
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-md border-b-[2.5px] border-outline">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        <Link
          href={session.activeChild ? "/map" : "/"}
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
          className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-surface/80 border-2 border-outline-subtle"
        >
          {desktopNav.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full font-display font-extrabold text-sm transition-all duration-[var(--duration-fast)] ease-[var(--ease-bouncy)] ${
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

        {/* Dynamic Auth-Aware Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {!session.authenticated ? (
            <Link
              href="/signup"
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-warm text-warm-fg border-[2.5px] border-outline storybook-btn font-display font-extrabold text-sm"
            >
              Parent Login
            </Link>
          ) : session.activeChild && !session.parentGateUnlocked ? (
            <>
              <Link
                href="/profiles"
                className="inline-flex items-center gap-2 min-h-[44px] pl-1.5 pr-3.5 rounded-full bg-surface border-[2.5px] border-outline storybook-btn font-display font-extrabold text-sm"
              >
                <ChildAvatar avatarId={session.activeChild.avatar} size={30} />
                <span className="max-w-[96px] truncate">
                  {session.activeChild.nickname}
                </span>
              </Link>
              <Link
                href="/parent"
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-surface-alt text-ink border-2 border-outline storybook-btn font-display font-extrabold text-xs"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Parent Lock
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/parent"
                className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-primary text-primary-fg border-[2.5px] border-outline storybook-btn font-display font-extrabold text-sm"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Parent Area
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-full bg-surface text-ink border-[2.5px] border-outline storybook-btn font-display font-extrabold text-sm cursor-pointer"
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
        className="lg:hidden border-t-2 border-outline-subtle bg-surface/95 px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {mobileNav.map(({ href, shortLabel, icon: Icon }) => {
          const active = isActive(href);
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
