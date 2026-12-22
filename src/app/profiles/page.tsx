"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Plus, ShieldCheck, Star } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { PipMascot } from "@/components/ui/PipMascot";

const PIN_SYMBOLS = [
  { id: "cat", emoji: "🐱", label: "Cat" },
  { id: "rocket", emoji: "🚀", label: "Rocket" },
  { id: "mango", emoji: "🥭", label: "Mango" },
  { id: "cricket", emoji: "🏏", label: "Cricket" },
  { id: "robot", emoji: "🤖", label: "Robot" },
  { id: "star", emoji: "🌟", label: "Star" },
  { id: "turtle", emoji: "🐢", label: "Turtle" },
  { id: "guitar", emoji: "🎸", label: "Guitar" },
];

const AVATARS = [
  { id: "snow-leopard", emoji: "🐆", label: "Snow Leopard" },
  { id: "markhor", emoji: "🐐", label: "Markhor" },
  { id: "falcon", emoji: "🦅", label: "Falcon" },
  { id: "panda", emoji: "🐼", label: "Panda" },
  { id: "robot", emoji: "🤖", label: "Robo-Pip" },
  { id: "astronaut", emoji: "🧑‍🚀", label: "Explorer" },
];

interface ChildSummary {
  id: string;
  nickname: string;
  avatar: string;
  grade: number;
  isLocked: boolean;
  starsEarned: number;
  streakDays: number;
}

export default function ProfilesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [children, setChildren] = useState<ChildSummary[]>([]);

  // Consent state
  const [isParentBox, setIsParentBox] = useState(false);
  const [agreedPrivacyBox, setAgreedPrivacyBox] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);

  // Add child modal state
  const [addOpen, setAddOpen] = useState(false);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState("snow-leopard");
  const [grade, setGrade] = useState(5);
  const [newPin, setNewPin] = useState<string[]>([]);
  const [addError, setAddError] = useState<string | null>(null);

  // Unlock child PIN modal state
  const [unlockChild, setUnlockChild] = useState<ChildSummary | null>(null);
  const [enteredPin, setEnteredPin] = useState<string[]>([]);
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
    const res = await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isParentOrGuardian: true,
        agreedToPrivacyNotice: true,
        noticeVersion: "2026-12-v1",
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
    if (newPin.length !== 4) {
      setAddError("Tap 4 pictures to set the secret picture PIN.");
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
    setNewPin([]);
    await loadProfiles();
  };

  const handleTapUnlockSymbol = async (symbolId: string) => {
    if (!unlockChild || enteredPin.length >= 4) return;
    setPinError(null);
    const next = [...enteredPin, symbolId];
    setEnteredPin(next);

    if (next.length === 4) {
      const res = await fetch(`/api/children/${unlockChild.id}/pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || "Wrong picture PIN.");
        setEnteredPin([]);
        if (res.status === 423) {
          await loadProfiles();
        }
        return;
      }
      setUnlockChild(null);
      setEnteredPin([]);
      router.push("/map");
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
          <Card tone="gold" className="flex flex-col sm:flex-row items-center gap-6">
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
              <ShieldCheck className="w-8 h-8 text-primary shrink-0" aria-hidden="true" />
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
              Pylo stores only a child&apos;s nickname, preset avatar, grade
              (4–7), hashed picture PIN, and learning results. Zero ads, zero
              trackers, and zero child code saved on our servers. Read the full{" "}
              <Link href="/privacy" className="underline font-extrabold text-primary">
                Children&apos;s Privacy Notice (2026-12-v1)
              </Link>
              .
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

              {consentError && (
                <p
                  role="alert"
                  className="p-3 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-sm font-extrabold"
                >
                  {consentError}
                </p>
              )}

              <Button type="submit" size="lg">
                Give Consent &amp; Continue
              </Button>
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
                <Button onClick={() => setAddOpen(true)}>
                  <Plus className="w-5 h-5" aria-hidden="true" />
                  Add Child
                </Button>
                <Link
                  href="/parent"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
                >
                  <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                  Parent Dashboard
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {children.map((child) => {
                const avatarObj =
                  AVATARS.find((a) => a.id === child.avatar) ?? AVATARS[0];
                return (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => {
                      setUnlockChild(child);
                      setEnteredPin([]);
                      setPinError(null);
                    }}
                    className="storybook-card storybook-btn p-6 text-center flex flex-col items-center gap-3 cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="w-20 h-20 rounded-full bg-gold-bg border-[2.5px] border-outline flex items-center justify-center text-4xl"
                    >
                      {avatarObj.emoji}
                    </span>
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
                        <Star className="w-3.5 h-3.5 text-gold fill-gold" aria-hidden="true" />
                        {child.starsEarned} Stars
                      </span>
                      {child.isLocked && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-danger-bg border border-danger">
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          PIN Locked
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              {children.length === 0 && (
                <Card className="sm:col-span-2 lg:col-span-3 text-center py-8 space-y-3">
                  <p className="font-display font-extrabold text-xl">
                    No child profiles yet!
                  </p>
                  <p className="text-sm font-semibold text-ink-muted">
                    Tap <strong>Add Child</strong> to create your child&apos;s
                    nickname, avatar, and fun 4-picture PIN.
                  </p>
                </Card>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Add Child Modal */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Child Profile"
        description="Only a nickname, preset avatar, grade (4–7), and 4-picture PIN are stored."
      >
        <form onSubmit={handleCreateChild} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="child-nickname" className="block text-sm font-extrabold">
              Nickname (no full name needed)
            </label>
            <input
              id="child-nickname"
              type="text"
              required
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Amina"
              className="w-full min-h-[46px] px-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-bold"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="child-grade" className="block text-sm font-extrabold">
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
            <p className="text-sm font-extrabold">Pick a Preset Avatar</p>
            <div className="grid grid-cols-3 gap-2">
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAvatar(a.id)}
                  aria-pressed={avatar === a.id}
                  className={`min-h-[48px] p-2 rounded-[var(--radius-sm)] border-2 font-bold text-sm cursor-pointer ${
                    avatar === a.id
                      ? "bg-primary text-primary-fg border-outline"
                      : "bg-surface-alt border-outline-subtle"
                  }`}
                >
                  {a.emoji} {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold">
                Tap 4 Pictures for Secret PIN ({newPin.length}/4)
              </p>
              {newPin.length > 0 && (
                <button
                  type="button"
                  onClick={() => setNewPin([])}
                  className="text-xs font-extrabold underline cursor-pointer min-h-[44px] px-2"
                >
                  Clear PIN
                </button>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {PIN_SYMBOLS.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() =>
                    setNewPin((prev) =>
                      prev.length < 4 ? [...prev, sym.id] : prev,
                    )
                  }
                  aria-label={`Add ${sym.label} to PIN`}
                  className="min-h-[48px] rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline text-xl cursor-pointer hover:bg-surface"
                >
                  {sym.emoji}
                </button>
              ))}
            </div>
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

      {/* Child Picture PIN Unlock Modal */}
      <Dialog
        open={Boolean(unlockChild)}
        onClose={() => setUnlockChild(null)}
        title={unlockChild ? `Hi ${unlockChild.nickname}!` : "Picture PIN"}
        description="Tap your 4 secret pictures to enter Pylo."
      >
        <div className="space-y-4">
          <div className="flex justify-center gap-3 py-1" aria-label="PIN progress">
            {[0, 1, 2, 3].map((idx) => (
              <span
                key={idx}
                className={`w-5 h-5 rounded-full border-2 border-outline ${
                  idx < enteredPin.length ? "bg-primary" : "bg-surface-alt"
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {PIN_SYMBOLS.map((sym) => (
              <button
                key={sym.id}
                type="button"
                onClick={() => handleTapUnlockSymbol(sym.id)}
                aria-label={sym.label}
                className="min-h-[56px] rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline storybook-btn text-2xl cursor-pointer"
              >
                {sym.emoji}
              </button>
            ))}
          </div>

          {pinError && (
            <p
              role="alert"
              className="p-3 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-sm font-extrabold text-center"
            >
              {pinError}
            </p>
          )}

          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setEnteredPin([])}>
              Clear
            </Button>
            <Button variant="secondary" onClick={() => setUnlockChild(null)}>
              Cancel
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
