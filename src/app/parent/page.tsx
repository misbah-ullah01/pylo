"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Download,
  Flame,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChildAvatar } from "@/components/ui/ChildAvatar";
import { Dialog } from "@/components/ui/Dialog";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { sampleParentChildren } from "@/data/sampleData";

interface LiveChild {
  id: string;
  nickname: string;
  avatar: string;
  grade: number;
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
}

interface SessionInfo {
  authenticated: boolean;
  email?: string;
  parentGateUnlocked: boolean;
  hasParentPin?: boolean;
}

export default function ParentDashboardPage() {
  const [session, setSession] = useState<SessionInfo>({
    authenticated: false,
    parentGateUnlocked: false,
  });
  const [liveChildren, setLiveChildren] = useState<LiveChild[]>([]);
  const [selectedChildId, setSelectedChildId] = useState(
    sampleParentChildren[0].id,
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resetPinOpen, setResetPinOpen] = useState(false);
  const [resetPinValue, setResetPinValue] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  // Parent Re-Auth Gate (blocks children from entering /parent!)
  const [parentPinInput, setParentPinInput] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [reauthOtpSent, setReauthOtpSent] = useState(false);
  const [reauthPreviewCode, setReauthPreviewCode] = useState<string | null>(
    null,
  );
  const [reauthCode, setReauthCode] = useState("");
  const [reauthError, setReauthError] = useState<string | null>(null);

  const loadParentState = async () => {
    try {
      const sRes = await fetch("/api/auth/session");
      const sData = await sRes.json();
      setSession({
        authenticated: Boolean(sData.authenticated),
        email: sData.email,
        parentGateUnlocked: Boolean(sData.parentGateUnlocked),
        hasParentPin: Boolean(sData.hasParentPin),
      });

      if (sData.authenticated && sData.parentGateUnlocked) {
        const cRes = await fetch("/api/children");
        if (cRes.ok) {
          const cData = await cRes.json();
          const list: LiveChild[] = cData.children ?? [];
          setLiveChildren(list);
          if (list.length > 0) {
            setSelectedChildId(list[0].id);
          }
        }
      }
    } catch {
      setSession({ authenticated: false, parentGateUnlocked: false });
    }
  };

  useEffect(() => {
    loadParentState();
  }, []);

  const handleVerifyParentPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setReauthError(null);
    setPinLoading(true);
    try {
      const res = await fetch("/api/auth/parent-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "verify", pin: parentPinInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReauthError(data.error || "Wrong Parent PIN.");
        setParentPinInput("");
        return;
      }
      setParentPinInput("");
      await loadParentState();
    } finally {
      setPinLoading(false);
    }
  };

  const handleRequestReauthOtp = async () => {
    if (!session.email) return;
    setReauthError(null);
    const res = await fetch("/api/auth/request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: session.email,
        captchaToken: "pylo-human-verified",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setReauthError(data.error || "Please wait before requesting a new code.");
      return;
    }
    setReauthOtpSent(true);
    if (data.localPreviewCode) {
      setReauthPreviewCode(String(data.localPreviewCode));
    }
  };

  const handleVerifyReauth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session.email) return;
    setReauthError(null);
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: session.email, token: reauthCode.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setReauthError(data.error || "Invalid 6-digit code.");
      return;
    }
    setReauthCode("");
    setReauthOtpSent(false);
    setReauthPreviewCode(null);
    await loadParentState();
  };

  // CHILD MODE BLOCK: If a family is signed in and a child is active (!parentGateUnlocked),
  // require parent email OTP re-authentication before showing Parent Dashboard!
  if (session.authenticated && !session.parentGateUnlocked) {
    return (
      <div className="min-h-screen text-ink">
        <AppHeader />
        <main className="max-w-lg mx-auto px-4 sm:px-6 py-10">
          <Card className="space-y-5" data-testid="parent-reauth-gate">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-gold-bg border-2 border-outline flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-gold-text" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                  Parent Re-Authentication Required
                </p>
                <h1 className="text-2xl font-display font-extrabold">
                  Parent Area Is Locked
                </h1>
              </div>
            </div>

            <p className="text-sm font-semibold text-ink-muted">
              To keep parent controls safe while a child is playing, enter your
              4-digit Parent PIN or verify with a 6-digit email code.
            </p>

            {/* Always show Parent 4-Digit PIN unlock box (keyboard + Enter supported!) */}
            <form
              onSubmit={handleVerifyParentPin}
              className="space-y-3 pb-4 border-b-2 border-outline-subtle"
            >
              <label
                htmlFor="unlock-parent-pin"
                className="block text-sm font-extrabold"
              >
                Unlock with 4-Digit Parent PIN
              </label>
              <div className="flex flex-wrap gap-2.5">
                <input
                  id="unlock-parent-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  required
                  disabled={pinLoading}
                  value={parentPinInput}
                  onChange={(e) =>
                    setParentPinInput(
                      e.target.value.replace(/\D/g, "").slice(0, 4),
                    )
                  }
                  placeholder="••••"
                  className="w-40 min-h-[48px] px-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-mono font-extrabold text-xl tracking-[0.35em] text-center"
                />
                <Button
                  type="submit"
                  disabled={pinLoading || parentPinInput.length !== 4}
                >
                  {pinLoading ? "Checking…" : "Unlock with PIN"}
                </Button>
              </div>
              {!session.hasParentPin && (
                <p className="text-xs font-semibold text-ink-muted">
                  Haven&apos;t set a Parent PIN yet? Use the 6-digit email code
                  below.
                </p>
              )}
            </form>

            {!reauthOtpSent ? (
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleRequestReauthOtp}>
                  Send 6-Digit Code to Parent Email
                </Button>
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
                >
                  Back to Adventure Map
                </Link>
              </div>
            ) : (
              <form onSubmit={handleVerifyReauth} className="space-y-3">
                {reauthPreviewCode && (
                  <p
                    data-testid="parent-reauth-preview-code"
                    className="p-3 rounded-[var(--radius-sm)] bg-gold-bg border-2 border-outline text-xs font-extrabold"
                  >
                    Local Preview Code:{" "}
                    <span className="font-mono text-sm tracking-widest">
                      {reauthPreviewCode}
                    </span>
                  </p>
                )}
                <label
                  htmlFor="reauth-otp"
                  className="block text-sm font-extrabold"
                >
                  Enter 6-Digit Parent Code
                </label>
                <input
                  id="reauth-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={reauthCode}
                  onChange={(e) =>
                    setReauthCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  className="w-full min-h-[48px] px-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-mono font-extrabold text-xl tracking-[0.35em] text-center"
                />
                <Button type="submit" disabled={reauthCode.length !== 6}>
                  Unlock Parent Dashboard
                </Button>
              </form>
            )}

            {reauthError && (
              <p
                role="alert"
                className="p-3 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-xs font-extrabold"
              >
                {reauthError}
              </p>
            )}
          </Card>
        </main>
      </div>
    );
  }

  const isLiveUnlocked = session.authenticated && session.parentGateUnlocked;

  const childrenList =
    isLiveUnlocked && liveChildren.length > 0
      ? liveChildren.map((c) => ({
          ...c,
          currentWorld:
            c.lessonsCompleted === 0
              ? "Ready for World 1, Lesson 1"
              : "World 1: Robot Village",
          totalLessons: 10,
          strengths:
            c.lessonsCompleted === 0
              ? ["Brand-new profile — no lessons completed yet"]
              : ["Giving step-by-step instructions", "Practicing safely"],
          needsPractice:
            c.lessonsCompleted === 0
              ? ["Start World 1, Lesson 1 on the Adventure Map!"]
              : ["Keep practicing 10 minutes a day!"],
          recentActivity:
            c.lessonsCompleted === 0
              ? [
                  {
                    when: "Fresh account",
                    summary: `${c.nickname} hasn't started a lesson yet (0 stars, 0-day streak)`,
                    stars: 0 as const,
                    hintsUsed: 0,
                  },
                ]
              : [
                  {
                    when: "Synced online",
                    summary: `${c.nickname} has completed ${c.lessonsCompleted} lesson(s)`,
                    stars: Math.min(3, Math.max(1, c.starsEarned)) as 1 | 2 | 3,
                    hintsUsed: 0,
                  },
                ],
        }))
      : sampleParentChildren.map((c) => ({ ...c, avatar: "snow-leopard" }));

  const child =
    childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];

  const completionPct = Math.min(
    100,
    Math.round((child.lessonsCompleted / child.totalLessons) * 100),
  );

  const handleExport = async () => {
    if (!isLiveUnlocked) {
      setNotice(
        "Sample preview mode. Sign in as a parent to export your live family JSON.",
      );
      return;
    }
    const res = await fetch("/api/parent/export");
    if (!res.ok) {
      setNotice("Could not export family data. Please verify parent sign-in.");
      return;
    }
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pylo-family-export.json";
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Downloaded your complete family data export (JSON).");
  };

  const handleDeleteChild = async () => {
    setDeleteDialogOpen(false);
    if (!isLiveUnlocked) {
      setNotice(
        "Preview mode: sign in as a parent to permanently delete live child profiles.",
      );
      return;
    }
    const res = await fetch(`/api/children/${child.id}`, { method: "DELETE" });
    if (!res.ok) {
      setNotice("Could not delete child profile.");
      return;
    }
    setNotice(
      `Permanently deleted ${child.nickname}'s profile and all associated progress rows.`,
    );
    await loadParentState();
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    setSession({ authenticated: false, parentGateUnlocked: false });
    setLiveChildren([]);
    setNotice("Signed out cleanly.");
  };

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              <ShieldCheck
                className="w-4 h-4 text-primary"
                aria-hidden="true"
              />
              Parent Dashboard •{" "}
              {isLiveUnlocked ? "Live Family Session" : "Sample Preview"} • No
              Ads
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
              Family Learning Overview
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isLiveUnlocked ? (
              <Link
                href="/signup"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-extrabold border-2 border-outline storybook-btn text-sm"
              >
                Sign In as Parent
              </Link>
            ) : (
              <>
                <Link
                  href="/profiles"
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
                >
                  Manage Profiles
                </Link>
                <Button variant="secondary" onClick={handleSignOut}>
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Sign Out
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Child selector */}
        <div
          role="group"
          aria-label="Select child profile"
          className="flex flex-wrap gap-2.5"
        >
          {childrenList.map((c) => {
            const active = c.id === child.id;
            return (
              <Button
                key={c.id}
                variant={active ? "primary" : "secondary"}
                aria-pressed={active}
                onClick={() => {
                  setSelectedChildId(c.id);
                  setNotice(null);
                }}
              >
                <ChildAvatar avatarId={c.avatar} size={26} />
                {c.nickname} (Grade {c.grade})
              </Button>
            );
          })}
        </div>

        {/* Summary Metrics */}
        <section
          aria-label={`${child.nickname}'s learning summary`}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Lessons Finished
              </p>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-info-bg border-2 border-outline"
              >
                <BookOpen className="w-4 h-4 text-info-text" />
              </span>
            </div>
            <p className="text-3xl font-display font-extrabold">
              {child.lessonsCompleted} / {child.totalLessons}
            </p>
            <div
              role="progressbar"
              aria-label="Course completion percentage"
              aria-valuenow={completionPct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 w-full rounded-full bg-surface-alt border-2 border-outline overflow-hidden"
            >
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-sm font-semibold text-ink-muted">
              {child.currentWorld}
            </p>
          </Card>

          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Stars Earned
              </p>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gold-bg border-2 border-outline"
              >
                <Star className="w-4 h-4 text-gold fill-gold" />
              </span>
            </div>
            <p className="text-3xl font-display font-extrabold">
              {child.starsEarned} ★
            </p>
            <p className="text-sm font-semibold text-ink-muted">
              Core lessons unlock by passing
            </p>
          </Card>

          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Practice Streak
              </p>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-surface-alt border-2 border-outline"
              >
                <Flame className="w-4 h-4 text-warm" />
              </span>
            </div>
            <p className="text-3xl font-display font-extrabold">
              {child.streakDays} {child.streakDays === 1 ? "day" : "days"}
            </p>
            <p className="text-sm font-semibold text-ink-muted">
              {child.freezesLeft}{" "}
              {child.freezesLeft === 1 ? "freeze" : "freezes"} earned (3-day
              streak or Boss)
            </p>
          </Card>
        </section>

        {/* Strengths & Needs Practice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card tone="info" className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              What {child.nickname} Is Great At
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-bold">
              {child.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>

          <Card tone="alt" className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              Where Extra Practice Helps
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-bold">
              {child.needsPractice.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">
            Recent Activity
          </h2>
          <ul className="space-y-2.5">
            {child.recentActivity.map((item, idx) => (
              <li
                key={idx}
                className="p-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-extrabold text-sm">{item.summary}</p>
                  <p className="text-xs font-semibold text-ink-muted">
                    {item.when} • {item.hintsUsed}{" "}
                    {item.hintsUsed === 1 ? "hint" : "hints"} used
                  </p>
                </div>
                <ProgressStars earned={item.stars} size="sm" />
              </li>
            ))}
          </ul>
        </Card>

        {/* Privacy & Data Controls */}
        <Card className="space-y-4">
          <div>
            <h2 className="text-xl font-display font-extrabold">
              Privacy &amp; Data Controls
            </h2>
            <p className="text-sm font-semibold text-ink-muted mt-1">
              We store only nickname, avatar, grade, and lesson results — never
              child source code, ads, or trackers.
            </p>
          </div>

          {notice && (
            <p
              role="status"
              className="p-3.5 rounded-[var(--radius-sm)] bg-success-bg border-2 border-success text-sm font-extrabold text-ink animate-pop-in"
            >
              {notice}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setResetPinValue("");
                setResetPinOpen(true);
              }}
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              Reset {child.nickname}&apos;s PIN
            </Button>
            <Button variant="secondary" onClick={handleExport}>
              <Download className="w-4 h-4" aria-hidden="true" />
              Export Family Data
            </Button>
            <Link
              href="/privacy"
              className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface text-ink font-display font-extrabold text-base border-[2.5px] border-outline storybook-btn"
            >
              Privacy Notice
            </Link>
            <Button
              variant="danger"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Delete {child.nickname}&apos;s Profile
            </Button>
          </div>
        </Card>
      </main>

      <Dialog
        open={resetPinOpen}
        onClose={() => setResetPinOpen(false)}
        title={`Reset ${child.nickname}'s 4-Digit PIN`}
        description="Set a new 4-digit PIN for your child (also clears any PIN lockout)."
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!isLiveUnlocked) {
              setResetPinOpen(false);
              setNotice("Sign in as a parent to reset a live child PIN.");
              return;
            }
            const res = await fetch(`/api/children/${child.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ pin: resetPinValue }),
            });
            const data = await res.json();
            if (!res.ok) {
              setNotice(data.error || "Could not reset PIN.");
              return;
            }
            setResetPinOpen(false);
            setResetPinValue("");
            setNotice(`Updated ${child.nickname}'s 4-digit PIN cleanly!`);
          }}
          className="space-y-4"
        >
          <input
            type="password"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            required
            value={resetPinValue}
            onChange={(e) =>
              setResetPinValue(e.target.value.replace(/\D/g, "").slice(0, 4))
            }
            placeholder="New 4-digit PIN"
            aria-label="New 4-digit child PIN"
            className="w-full min-h-[48px] px-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-mono font-extrabold text-xl tracking-[0.35em]"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setResetPinOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={resetPinValue.length !== 4}>
              Save New PIN
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title={`Delete ${child.nickname}'s profile?`}
        description="This permanently removes their nickname, avatar, stars, streaks, and results."
      >
        <div className="flex justify-end gap-3 mt-4">
          <Button
            variant="secondary"
            onClick={() => setDeleteDialogOpen(false)}
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteChild}>
            Confirm Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
