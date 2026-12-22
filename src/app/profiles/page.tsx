"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Delete, Lock, Plus, ShieldCheck, Star } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AVATAR_OPTIONS, ChildAvatar } from "@/components/ui/ChildAvatar";
import { Dialog } from "@/components/ui/Dialog";
import { PipMascot } from "@/components/ui/PipMascot";

interface ChildSummary {
  id: string;
  nickname: string;
  avatar: string;
  grade: number;
  isLocked: boolean;
  starsEarned: number;
  streakDays: number;
}

const KEYPAD_DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export default function ProfilesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [parentGateUnlocked, setParentGateUnlocked] = useState(false);
  const [children, setChildren] = useState<ChildSummary[]>([]);

  // Consent & Parent PIN onboarding state
  const [isParentBox, setIsParentBox] = useState(false);
  const [agreedPrivacyBox, setAgreedPrivacyBox] = useState(false);
  const [parentPinSetup, setParentPinSetup] = useState("");
  const [consentError, setConsentError] = useState<string | null>(null);

  // Add child modal state
  const [addOpen, setAddOpen] = useState(false);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState<string>("snow-leopard");
  const [grade, setGrade] = useState(5);
  const [newPin, setNewPin] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  // Unlock child 4-digit PIN modal state
  const [unlockChild, setUnlockChild] = useState<ChildSummary | null>(null);
  const [enteredPin, setEnteredPin] = useState("");
  const [pinChecking, setPinChecking] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/children");
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      setAuthenticated(true);
      setHasConsent(Boolean(data.hasConsent));
      setParentGateUnlocked(Boolean(data.parentGateUnlocked));
      setChildren(data.children ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const handleGiveConsent = async (e: React.FormEvent) => {
    e.preventDefault();
    setConsentError(null);
    if (!isParentBox || !agreedPrivacyBox) {
      setConsentError("Please check both boxes to record parental consent.");
      return;
    }
    if (!/^\d{4}$/.test(parentPinSetup)) {
      setConsentError("Please set a 4-digit Parent Lock PIN (e.g. 9876).");
      return;
    }
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isParentOrGuardian: true,
        agreedToPrivacyNotice: true,
        noticeVersion: "2026-12-v1",
        parentPin: parentPinSetup,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setConsentError(data.error || "Could not record consent.");
      return;
    }
    setHasConsent(true);
  };

  const handleCreateChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    if (!/^\d{4}$/.test(newPin)) {
      setAddError("Enter a 4-digit numeric PIN (e.g. 1234).");
      return;
    }
    const res = await fetch("/api/children", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nickname: nickname.trim(),
        avatar,
        grade,
        pin: newPin,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAddError(data.error || "Could not create child profile.");
      return;
    }
    setAddOpen(false);
    setNickname("");
    setNewPin("");
    await loadProfiles();
  };

  const submitUnlockPin = async (pinToVerify: string) => {
    if (!unlockChild || pinToVerify.length !== 4 || pinChecking) return;
    setPinError(null);
    setPinChecking(true);
    try {
      const res = await fetch(`/api/children/${unlockChild.id}/pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinToVerify }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || "Wrong 4-digit PIN. Please try again.");
        setEnteredPin("");
        if (res.status === 423) {
          await loadProfiles();
        }
        return;
      }
      setUnlockChild(null);
      setEnteredPin("");
      router.push("/map");
    } catch {
      setPinError("Network error while checking PIN. Please try again.");
    } finally {
      setPinChecking(false);
    }
  };

  const handleTapDigit = (digit: string) => {
    if (pinChecking || enteredPin.length >= 4) return;
    const next = enteredPin + digit;
    setEnteredPin(next);
    if (next.length === 4) {
      void submitUnlockPin(next);
    }
  };

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {loading ? (
          <Card className="text-center py-10 font-display font-bold">
            Loading family profiles…
          </Card>
        ) : !authenticated ? (
          <Card
            tone="gold"
            className="flex flex-col sm:flex-row items-center gap-6"
          >
            <PipMascot expression="happy" size={100} animate />
            <div className="space-y-3 text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
                Parent Sign-In Required
              </h1>
              <p className="text-sm sm:text-base font-semibold">
                Sign in with a parent email and 6-digit code first, then choose
                or add your child&apos;s profile!
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-extrabold border-[2.5px] border-outline storybook-btn"
              >
                Parent Sign-Up / Log In
              </Link>
            </div>
          </Card>
        ) : !hasConsent ? (
          <Card className="max-w-2xl mx-auto space-y-5">
            <div className="flex items-center gap-3">
              <ShieldCheck
                className="w-8 h-8 text-primary shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                  Step 1 of 2 • Verifiable Parental Consent
                </p>
                <h1 className="text-2xl font-display font-extrabold">
                  Parent Consent Before Creating a Child Profile
                </h1>
              </div>
            </div>

            <p className="text-sm font-semibold text-ink-muted">
              Pylo stores only a child&apos;s nickname, custom avatar, grade
              (4–7), salted hashed 4-digit PIN, and learning results. Zero ads,
              zero trackers, and zero child source code saved on our servers.
            </p>

            <form onSubmit={handleGiveConsent} className="space-y-3">
              <label className="flex items-start gap-3 p-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline cursor-pointer min-h-[48px]">
                <input
                  type="checkbox"
                  checked={isParentBox}
                  onChange={(e) => setIsParentBox(e.target.checked)}
                  className="w-5 h-5 mt-0.5 accent-[var(--accent-primary)]"
                />
                <span className="text-sm font-bold">
                  I confirm I am the parent or legal guardian of the child who
                  will use this account.
                </span>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline cursor-pointer min-h-[48px]">
                <input
                  type="checkbox"
                  checked={agreedPrivacyBox}
                  onChange={(e) => setAgreedPrivacyBox(e.target.checked)}
                  className="w-5 h-5 mt-0.5 accent-[var(--accent-primary)]"
                />
                <span className="text-sm font-bold">
                  I give verifiable parental consent under Pylo&apos;s Privacy
                  Notice (v2026-12-v1) to create my child&apos;s profile.
                </span>
              </label>

              <div className="space-y-1.5 pt-1">
                <label
                  htmlFor="parent-pin-setup"
                  className="block text-sm font-extrabold"
                >
                  Set Your 4-Digit Parent Lock PIN (keeps children out of Parent
                  Area)
                </label>
                <input
                  id="parent-pin-setup"
                  type="password"
                  inputMode="numeric"
                  pattern="\d{4}"
                  maxLength={4}
                  required
                  value={parentPinSetup}
                  onChange={(e) =>
                    setParentPinSetup(
                      e.target.value.replace(/\D/g, "").slice(0, 4),
                    )
                  }
                  placeholder="e.g. 9876"
                  className="w-full max-w-xs min-h-[48px] px-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-mono font-extrabold text-xl tracking-[0.35em]"
                />
              </div>

              {consentError && (
                <p
                  role="alert"
                  className="p-3 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-sm font-extrabold"
                >
                  {consentError}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <Button type="submit" size="lg">
                  Give Consent &amp; Continue
                </Button>
                <Link
                  href="/privacy"
                  className="inline-flex items-center justify-center min-h-[54px] px-5 rounded-[var(--radius-lg)] bg-surface border-[2.5px] border-outline storybook-btn font-display font-extrabold text-sm"
                >
                  Read Privacy Notice
                </Link>
              </div>
            </form>
          </Card>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                  Family Profiles • Tap Your Avatar
                </p>
                <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
                  Who Is Playing Today?
                </h1>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {parentGateUnlocked ? (
                  <Button onClick={() => setAddOpen(true)}>
                    <Plus className="w-5 h-5" aria-hidden="true" />
                    Add Child
                  </Button>
                ) : (
                  <Link
                    href="/parent"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
                  >
                    <Lock className="w-4 h-4 text-primary" aria-hidden="true" />
                    Parent Unlock to Add Child
                  </Link>
                )}
                <Link
                  href="/parent"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
                >
                  <ShieldCheck
                    className="w-4 h-4 text-primary"
                    aria-hidden="true"
                  />
                  {parentGateUnlocked ? "Parent Dashboard" : "Parent Lock"}
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {children.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => {
                    setUnlockChild(child);
                    setEnteredPin("");
                    setPinError(null);
                  }}
                  className="storybook-card storybook-btn p-6 text-center flex flex-col items-center gap-3 cursor-pointer"
                >
                  <ChildAvatar avatarId={child.avatar} size={84} />
                  <div>
                    <p className="text-xl font-display font-extrabold">
                      {child.nickname}
                    </p>
                    <p className="text-xs font-bold text-ink-muted">
                      Grade {child.grade}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-extrabold">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-alt border border-outline">
                      <Star
                        className="w-3.5 h-3.5 text-gold fill-gold"
                        aria-hidden="true"
                      />
                      {child.starsEarned}{" "}
                      {child.starsEarned === 1 ? "Star" : "Stars"}
                    </span>
                    {child.isLocked && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-danger-bg border border-danger">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        PIN Locked
                      </span>
                    )}
                  </div>
                </button>
              ))}

              {children.length === 0 && (
                <Card className="sm:col-span-2 lg:col-span-3 text-center py-8 space-y-3">
                  <p className="font-display font-extrabold text-xl">
                    No child profiles yet!
                  </p>
                  <p className="text-sm font-semibold text-ink-muted">
                    Tap <strong>Add Child</strong> to create your child&apos;s
                    nickname, custom avatar, and 4-digit PIN. Fresh profiles
                    start at 0 stars and Lesson 1!
                  </p>
                </Card>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Add Child Modal (with fixed Dialog focus & 4-digit PIN!) */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Child Profile"
        description="Only a nickname, custom avatar, grade (4–7), and hashed 4-digit PIN are stored."
      >
        <form onSubmit={handleCreateChild} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="child-nickname"
              className="block text-sm font-extrabold"
            >
              Nickname (no full name needed)
            </label>
            <input
              id="child-nickname"
              type="text"
              required
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Hassan"
              className="w-full min-h-[46px] px-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-bold"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="child-grade"
              className="block text-sm font-extrabold"
            >
              Grade
            </label>
            <select
              id="child-grade"
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value))}
              className="w-full min-h-[46px] px-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-bold"
            >
              {[4, 5, 6, 7].map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <p className="text-sm font-extrabold">Pick a Custom Avatar</p>
            <div className="grid grid-cols-3 gap-2">
              {AVATAR_OPTIONS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAvatar(a.id)}
                  aria-pressed={avatar === a.id}
                  className={`min-h-[76px] p-2 rounded-[var(--radius-sm)] border-2 font-bold text-xs cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    avatar === a.id
                      ? "bg-primary text-primary-fg border-outline"
                      : "bg-surface-alt border-outline-subtle"
                  }`}
                >
                  <ChildAvatar avatarId={a.id} size={40} />
                  <span>{a.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="child-pin" className="block text-sm font-extrabold">
              4-Digit Secret PIN
            </label>
            <input
              id="child-pin"
              type="password"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              required
              value={newPin}
              onChange={(e) =>
                setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="e.g. 2468"
              className="w-full min-h-[48px] px-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-mono font-extrabold text-xl tracking-[0.35em]"
            />
          </div>

          {addError && (
            <p
              role="alert"
              className="p-2.5 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-xs font-extrabold"
            >
              {addError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Child Profile</Button>
          </div>
        </form>
      </Dialog>

      {/* Child 4-Digit PIN Unlock Modal (Supports BOTH keyboard typing + Enter AND on-screen keypad!) */}
      <Dialog
        open={Boolean(unlockChild)}
        onClose={() => {
          if (!pinChecking) setUnlockChild(null);
        }}
        title={unlockChild ? `Hi ${unlockChild.nickname}!` : "Enter PIN"}
        description="Type your 4-digit PIN on the keyboard (press Enter) or tap the keypad."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitUnlockPin(enteredPin);
          }}
          className="space-y-4"
        >
          <div className="max-w-[220px] mx-auto">
            <label htmlFor="child-unlock-pin-input" className="sr-only">
              4-digit child PIN
            </label>
            <input
              id="child-unlock-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              disabled={pinChecking}
              value={enteredPin}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                setEnteredPin(digits);
                setPinError(null);
                if (digits.length === 4) {
                  void submitUnlockPin(digits);
                }
              }}
              placeholder="••••"
              className="w-full min-h-[52px] px-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-mono font-extrabold text-2xl tracking-[0.45em] text-center"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
            {KEYPAD_DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                disabled={pinChecking}
                onClick={() => handleTapDigit(digit)}
                className="min-h-[54px] rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline storybook-btn font-display font-extrabold text-xl cursor-pointer disabled:opacity-50"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              disabled={pinChecking}
              onClick={() => {
                setEnteredPin("");
                setPinError(null);
              }}
              className="min-h-[54px] rounded-[var(--radius-md)] bg-surface border-2 border-outline font-display font-extrabold text-sm cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={pinChecking}
              onClick={() => handleTapDigit("0")}
              className="min-h-[54px] rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline storybook-btn font-display font-extrabold text-xl cursor-pointer disabled:opacity-50"
            >
              0
            </button>
            <button
              type="button"
              aria-label="Backspace"
              disabled={pinChecking}
              onClick={() => setEnteredPin((prev) => prev.slice(0, -1))}
              className="min-h-[54px] rounded-[var(--radius-md)] bg-surface border-2 border-outline flex items-center justify-center cursor-pointer"
            >
              <Delete className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {pinChecking && (
            <p
              role="status"
              className="p-2.5 rounded-[var(--radius-sm)] bg-info-bg border-2 border-primary text-sm font-extrabold text-center"
            >
              Checking PIN…
            </p>
          )}

          {pinError && (
            <p
              role="alert"
              className="p-3 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-sm font-extrabold text-center"
            >
              {pinError}
            </p>
          )}

          <div className="flex justify-center">
            <Button
              type="submit"
              disabled={pinChecking || enteredPin.length !== 4}
            >
              {pinChecking ? "Unlocking…" : "Unlock Profile"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
