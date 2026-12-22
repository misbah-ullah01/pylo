"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AVATAR_OPTIONS, ChildAvatar } from "@/components/ui/ChildAvatar";
import { PipMascot } from "@/components/ui/PipMascot";

export default function SignUpPage() {
  const router = useRouter();
  const { authenticated, user, setSessionUser } = useSession();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [grade, setGrade] = useState(5);
  const [avatar, setAvatar] = useState("snow-leopard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authenticated && user) {
      router.replace("/dashboard");
    }
  }, [authenticated, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const payload =
        mode === "signup"
          ? {
              name: name.trim(),
              email: email.trim(),
              password,
              avatar,
              grade,
              timezone:
                Intl.DateTimeFormat().resolvedOptions().timeZone ||
                "Asia/Karachi",
            }
          : {
              email: email.trim(),
              password,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not sign in. Please try again.");
        return;
      }

      if (data.user) {
        setSessionUser(data.user);
      }
      router.push("/dashboard");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Card className="space-y-6">
          <div className="flex items-center gap-4">
            <PipMascot
              expression={error ? "thinking" : "happy"}
              size={76}
              animate
            />
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary mb-1">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Free Python Adventure
              </p>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                {mode === "signup" ? "Create Your Account" : "Welcome Back!"}
              </h1>
            </div>
          </div>

          {/* Mode switcher */}
          <div
            role="tablist"
            aria-label="Account mode"
            className="grid grid-cols-2 gap-1.5 p-1.5 rounded-full bg-surface-alt border-2 border-outline"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`min-h-[44px] rounded-full font-display font-extrabold text-sm cursor-pointer transition-all ${
                mode === "login"
                  ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                  : "text-ink hover:bg-surface border-2 border-transparent"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`min-h-[44px] rounded-full font-display font-extrabold text-sm cursor-pointer transition-all ${
                mode === "signup"
                  ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                  : "text-ink hover:bg-surface border-2 border-transparent"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label
                  htmlFor="user-name"
                  className="block text-sm font-extrabold mb-1.5"
                >
                  Your Name
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    id="user-name"
                    type="text"
                    required
                    maxLength={40}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ayesha or Bilal"
                    className="w-full min-h-[48px] pl-10 pr-4 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline text-base font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="user-email"
                className="block text-sm font-extrabold mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="user-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[48px] pl-10 pr-4 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline text-base font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="user-password"
                className="block text-sm font-extrabold mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="user-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "signup" ? 8 : 1}
                  maxLength={128}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === "signup"
                      ? "At least 8 characters"
                      : "Enter your password"
                  }
                  className="w-full min-h-[48px] pl-10 pr-12 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline text-base font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {mode === "signup" && (
              <>
                <div>
                  <label className="block text-sm font-extrabold mb-1.5">
                    Choose Your Avatar
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {AVATAR_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAvatar(opt.id)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-[var(--radius-sm)] border-2 cursor-pointer transition-all ${
                          avatar === opt.id
                            ? "border-primary bg-primary/15 scale-[1.03]"
                            : "border-outline-subtle bg-surface-alt hover:border-outline"
                        }`}
                      >
                        <ChildAvatar avatarId={opt.id} size={40} />
                        <span className="text-[11px] font-extrabold leading-tight">
                          {opt.label.split(" ")[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-extrabold mb-1.5">
                    Grade
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[4, 5, 6, 7].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGrade(g)}
                        className={`min-h-[44px] rounded-[var(--radius-sm)] border-2 font-display font-extrabold text-sm cursor-pointer ${
                          grade === g
                            ? "bg-primary text-primary-fg border-outline shadow-[var(--shadow-chunky-sm)]"
                            : "bg-surface-alt text-ink border-outline-subtle hover:border-outline"
                        }`}
                      >
                        Grade {g}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {error && (
              <div
                role="alert"
                className="p-3 rounded-[var(--radius-sm)] bg-danger-soft border-2 border-danger text-sm font-bold text-ink"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading
                ? mode === "signup"
                  ? "Creating Account..."
                  : "Signing In..."
                : mode === "signup"
                  ? "Create Account & Start Learning"
                  : "Sign In"}
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
          </form>

          <p className="text-xs font-semibold text-ink-muted text-center">
            100% free, ad-free, and safe. Read our{" "}
            <Link href="/privacy" className="text-primary underline font-bold">
              Privacy Notice
            </Link>
            .
          </p>
        </Card>
      </main>
    </div>
  );
}
