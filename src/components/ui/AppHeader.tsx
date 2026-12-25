"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Code2, LogOut, ShieldAlert, Star, Users } from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { ChildAvatar } from "./ChildAvatar";
import { PyloLogo } from "./PyloLogo";
import { ThemeToggle } from "./ThemeToggle";

/** Lessons turn off sticky, because they have a step bar of their own that sticks. */
export function AppHeader({ sticky = true }: { sticky?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, authenticated, user, signOut } = useSession();

  // Three places, each listed once. The logo is the way home.
  const nav = [
    { href: "/map", label: "Lessons", icon: BookOpen, also: ["/lesson", "/placement", "/lookup"] },
    { href: "/dashboard", label: "My progress", icon: Star, also: [] },
    { href: "/studio", label: "Playground", icon: Code2, also: [] },
  ];
  const isActive = (item: (typeof nav)[number]) =>
    [item.href, ...item.also].some((p) => pathname.startsWith(p));

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header className={`${sticky ? "sticky top-0" : ""} z-40 bg-surface border-b border-outline-subtle`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        <Link
          href="/"
          aria-label="Pylo home"
          className="group inline-flex items-center gap-2.5 min-h-[44px] px-1.5 rounded-xl font-display font-extrabold text-2xl tracking-tight text-ink shrink-0"
        >
          <PyloLogo
            size={38}
            className=""
          />
          <span>Pylo</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {nav.map((item) => {
            const { href, label } = item;
            const active = isActive(item);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 border-b-2 text-base transition-colors ${
                  active
                    ? "border-primary text-primary font-bold"
                    : "border-transparent text-ink hover:border-outline"
                }`}
              >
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
              className="w-20 h-10 rounded-[var(--radius-md)] bg-surface-alt border border-outline-subtle animate-pulse"
            />
          ) : !authenticated || !user ? (
            // The sign-in page is this button's destination, so it isn't repeated there.
            pathname !== "/signup" && (
            <Link
              href="/signup"
              className="inline-flex items-center justify-center min-h-[44px] px-3.5 sm:px-4 rounded-[var(--radius-md)] bg-surface text-ink border border-outline storybook-btn font-display font-bold text-base"
            >
              Sign In
            </Link>
            )
          ) : (
            <>
              {/* Separate Parent Control Panel pill — ONLY for parents/admin */}
              {(user.role === "parent" || user.role === "admin") && (
                <Link
                  href="/parent"
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[var(--radius-md)] border border-outline storybook-btn font-display font-bold text-sm ${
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
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[var(--radius-md)] border border-outline storybook-btn font-display font-bold text-sm ${
                    pathname === "/admin"
                      ? "bg-danger text-danger-fg"
                      : "bg-warm text-warm-fg"
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}

              <span className="inline-flex items-center gap-2 px-1.5 text-ink">
                <ChildAvatar avatarId={user.avatar} size={32} />
                <span className="max-w-[90px] truncate hidden sm:inline">{user.name}</span>
              </span>

              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-[var(--radius-md)] bg-surface text-ink border border-outline storybook-btn font-display font-bold text-sm cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>

      {/* Phones and tablets: the same three places, at the bottom where thumbs reach. */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-outline-subtle bg-surface px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] grid grid-cols-3 gap-1"
      >
        {nav.map((item) => {
          const { href, label, icon: Icon } = item;
          const active = isActive(item);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center min-h-[52px] rounded-[var(--radius-md)] text-sm font-bold ${
                active ? "bg-success-bg text-ink" : "text-ink-muted"
              }`}
            >
              <Icon className="w-6 h-6" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
