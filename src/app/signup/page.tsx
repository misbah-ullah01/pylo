"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "@/components/auth/SessionProvider";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { AVATAR_OPTIONS, ChildAvatar } from "@/components/ui/ChildAvatar";
import { PasswordField } from "@/components/ui/PasswordField";
import { fieldInput, fieldLabel } from "@/components/ui/fieldStyles";

function SignUpFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { authenticated, user, setSessionUser } = useSession();

  // Fix B8: ?mode=signup opens Create Account tab directly!
  const initialMode =
    searchParams.get("mode") === "signup" ? "signup" : "login";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [accountType, setAccountType] = useState<"student" | "parent">("student");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState(6);
  const [avatar, setAvatar] = useState("snow-leopard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authenticated && user) {
      router.replace(user.role === "parent" ? "/parent" : "/dashboard");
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
              username: username.trim() || undefined,
              email: email.trim(),
              password,
              avatar,
              grade,
              accountType,
              timezone:
                Intl.DateTimeFormat().resolvedOptions().timeZone ||
                "Asia/Karachi",
            }
          : {
              identifier: identifier.trim(),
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
        router.push(data.user.role === "parent" ? "/parent" : "/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchTo = (next: "login" | "signup") => {
    setMode(next);
    setError(null);
    // A password filled in for signing in must never end up in a new account.
    setPassword("");
  };

  const choice = (on: boolean) =>
    `min-h-[48px] px-3 rounded-[var(--radius-md)] border-2 font-bold cursor-pointer ${
      on ? "border-primary bg-info-bg text-ink" : "border-outline-subtle bg-surface text-ink-muted hover:border-outline"
    }`;

  return (
    <div className="space-y-7">
      <div className="space-y-2">
        <h1 className="font-display text-4xl sm:text-5xl">
          {mode === "signup" ? "Create your free account" : "Welcome back"}
        </h1>
        <p className="text-lg text-ink-muted">
          {mode === "signup" ? "Already have one?" : "New to Pylo?"}{" "}
          <button
            type="button"
            onClick={() => switchTo(mode === "signup" ? "login" : "signup")}
            className="min-h-[44px] text-primary font-bold underline cursor-pointer"
          >
            {mode === "signup" ? "Sign in instead" : "Create an account"}
          </button>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {mode === "signup" && (
          <>
            <fieldset>
              <legend className={fieldLabel}>Who is this account for?</legend>
              <div className="grid grid-cols-2 gap-2">
                {(["student", "parent"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={accountType === type}
                    onClick={() => setAccountType(type)}
                    className={choice(accountType === type)}
                  >
                    {type === "student" ? "A student" : "A parent"}
                  </button>
                ))}
              </div>
              {accountType === "parent" && (
                <p className="text-ink-muted mt-2">
                  You can add your children, follow their progress and reset their passwords.
                </p>
              )}
            </fieldset>

            <div>
              <label htmlFor="user-name" className={fieldLabel}>
                Your Name
              </label>
              <input
                id="user-name"
                type="text"
                required
                maxLength={40}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={fieldInput}
              />
            </div>

            <div>
              <label htmlFor="user-username" className={fieldLabel}>
                Unique Username
              </label>
              <input
                id="user-username"
                type="text"
                required
                minLength={3}
                maxLength={24}
                pattern="[a-zA-Z0-9_]{3,24}"
                autoComplete="username"
                aria-describedby="username-help"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={fieldInput}
              />
              <p id="username-help" className="text-ink-muted mt-1.5">
                Letters, numbers and _ only, like ayesha_coder.
              </p>
            </div>

            <div>
              <label htmlFor="user-email" className={fieldLabel}>
                Email Address
              </label>
              <input
                id="user-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldInput}
              />
            </div>
          </>
        )}

        {mode === "login" && (
          <div>
            <label htmlFor="login-identifier" className={fieldLabel}>
              Email or Username
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className={fieldInput}
            />
          </div>
        )}

        <PasswordField
          key={mode}
          id="user-password"
          label="Password"
          kind={mode === "signup" ? "new" : "current"}
          value={password}
          onChange={setPassword}
          help={
            mode === "signup"
              ? "At least 8 characters. Three words you can remember work well."
              : "Forgot it? If a parent made your account, they can set a new one in the parent panel."
          }
        />

        {mode === "signup" && accountType === "student" && (
          <>
            <fieldset>
              <legend className={fieldLabel}>Pick a picture</legend>
              <div className="grid grid-cols-3 gap-2">
                {AVATAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={avatar === opt.id}
                    onClick={() => setAvatar(opt.id)}
                    className={`${choice(avatar === opt.id)} flex flex-col items-center gap-1 py-2`}
                  >
                    <ChildAvatar avatarId={opt.id} size={40} />
                    <span className="leading-tight">{opt.label.split(" ")[0]}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className={fieldLabel}>Grade</legend>
              <div className="grid grid-cols-5 gap-2">
                {[4, 5, 6, 7, 8].map((g) => (
                  <button key={g} type="button" aria-pressed={grade === g} onClick={() => setGrade(g)} className={choice(grade === g)}>
                    {g}
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {error && (
          <p role="alert" className="p-3 rounded-[var(--radius-md)] bg-danger-soft border border-danger">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? "One moment" : mode === "signup" ? "Create Account" : "Sign In"}
        </Button>
      </form>

      <p className="text-ink-muted">
        Free, with no ads.{" "}
        <Link href="/privacy" className="inline-flex items-center min-h-[44px] text-primary underline font-bold">
          How we look after your data
        </Link>
      </p>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1 max-w-lg w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <Suspense
          fallback={
            <p className="text-ink-muted">Loading</p>
          }
        >
          <SignUpFormInner />
        </Suspense>
      </main>
    </div>
  );
}
