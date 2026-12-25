"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  KeyRound,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldAlert,
  Star,
  Users,
} from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AVATAR_OPTIONS, ChildAvatar } from "@/components/ui/ChildAvatar";
import { Dialog } from "@/components/ui/Dialog";
import { LESSON_SEQUENCE } from "@/data/curriculum";

interface ChildReport {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  grade: number;
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
  lastActiveDate: string | null;
  recentSkills: string[];
  questionToAsk: string;
  createdAt: string;
}

export default function ParentControlPanelPage() {
  const { loading: sessionLoading, authenticated, user } = useSession();

  const [children, setChildren] = useState<ChildReport[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Child modal
  const [addOpen, setAddOpen] = useState(false);
  const [childName, setChildName] = useState("");
  const [childUsername, setChildUsername] = useState("");
  const [childEmail, setChildEmail] = useState("");
  const [childPassword, setChildPassword] = useState("");
  const [childGrade, setChildGrade] = useState(6);
  const [childAvatar, setChildAvatar] = useState("snow-leopard");
  const [addBusy, setAddBusy] = useState(false);

  // Reset Child Password modal (ONLY control parents have over child auth!)
  const [pwTarget, setPwTarget] = useState<ChildReport | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  const isParentOrAdmin =
    authenticated && (user?.role === "parent" || user?.role === "admin");

  const loadChildren = useCallback(async () => {
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/parent/children", { cache: "no-store" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setErrorMsg(d.error || "Could not load children.");
        return;
      }
      const data = await res.json();
      setChildren(data.children ?? []);
    } catch {
      setErrorMsg("Network error loading children.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isParentOrAdmin) {
      void loadChildren();
    } else if (!sessionLoading) {
      setLoadingData(false);
    }
  }, [isParentOrAdmin, sessionLoading, loadChildren]);

  const handleCreateChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/parent/children", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: childName.trim(),
          username: childUsername.trim(),
          email: childEmail.trim(),
          password: childPassword,
          grade: childGrade,
          avatar: childAvatar,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not register child.");
        return;
      }
      setStatusMsg(
        `Registered ${childName.trim()} (@${childUsername.trim().toLowerCase()})! They can now sign in with their username or email.`,
      );
      setAddOpen(false);
      setChildName("");
      setChildUsername("");
      setChildEmail("");
      setChildPassword("");
      await loadChildren();
    } finally {
      setAddBusy(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwTarget) return;
    setPwBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/parent/children/${pwTarget.id}/password`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not reset password.");
        return;
      }
      setStatusMsg(
        `Password updated for ${pwTarget.name} (@${pwTarget.username}).`,
      );
      setPwTarget(null);
      setNewPassword("");
    } finally {
      setPwBusy(false);
    }
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppHeader />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
          <Card>
            <p className="font-bold text-ink-muted">Loading Parent Panel...</p>
          </Card>
        </main>
      </div>
    );
  }

  if (!isParentOrAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppHeader />
        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-12">
          <Card className="space-y-4 text-center">
            <ShieldAlert className="w-12 h-12 text-danger mx-auto" />
            <h1 className="font-display font-extrabold text-2xl">
              Parent Control Panel Only
            </h1>
            <p className="text-sm font-semibold text-ink-muted">
              This panel is separate from student accounts. Sign in with a Parent account to register children, view progress reports, reset child passwords, and preview the full 66-lesson course.
            </p>
            <div className="flex justify-center gap-3">
              <Link href="/signup?mode=signup">
                <Button variant="primary">Create Parent Account</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="secondary">Back to Dashboard</Button>
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-primary flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              Separate Parent Control Panel • {user.email}
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
              Family Learning Reports
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/map">
              <Button variant="secondary">
                <BookOpen className="w-4 h-4" />
                Preview All 13 Worlds (66 Lessons)
              </Button>
            </Link>
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              <Plus className="w-4 h-4" />
              Register Child
            </Button>
            <Button
              variant="secondary"
              onClick={() => void loadChildren()}
              disabled={loadingData}
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`}
              />
            </Button>
          </div>
        </section>

        {statusMsg && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-success-bg border-2 border-success text-sm font-extrabold text-ink"
          >
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-danger-soft border-2 border-danger text-sm font-extrabold text-ink"
          >
            {errorMsg}
          </div>
        )}

        {/* Children Cards */}
        {loadingData ? (
          <Card>
            <p className="text-sm font-bold text-ink-muted">
              Loading your children&apos;s progress...
            </p>
          </Card>
        ) : children.length === 0 ? (
          <Card className="text-center py-10 space-y-3">
            <h2 className="font-display font-extrabold text-xl">
              No Children Registered Yet
            </h2>
            <p className="text-sm font-semibold text-ink-muted max-w-lg mx-auto">
              Register your child with a unique username, custom email, and password. They will progress sequentially to unlock lessons while you see their live reports and can preview the entire course!
            </p>
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              <Plus className="w-4 h-4" />
              Register First Child
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {children.map((child) => (
              <Card key={child.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ChildAvatar avatarId={child.avatar} size={56} />
                    <div>
                      <h2 className="font-display font-extrabold text-xl">
                        {child.name}
                      </h2>
                      <p className="text-xs font-bold text-ink-muted">
                        @{child.username} • Grade {child.grade} • {child.email}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      setPwTarget(child);
                      setNewPassword("");
                    }}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    Reset Password
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-surface-alt border border-outline-subtle">
                    <p className="text-[11px] font-extrabold uppercase text-ink-muted">
                      Lessons
                    </p>
                    <p className="font-display font-extrabold text-lg">
                      {child.lessonsCompleted}/{LESSON_SEQUENCE.length}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-surface-alt border border-outline-subtle">
                    <p className="text-[11px] font-extrabold uppercase text-ink-muted">
                      Stars
                    </p>
                    <p className="font-display font-extrabold text-lg inline-flex items-center gap-1 justify-center">
                      <Star className="w-4 h-4 text-gold fill-gold" />
                      {child.starsEarned}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-surface-alt border border-outline-subtle">
                    <p className="text-[11px] font-extrabold uppercase text-ink-muted">
                      Active Days
                    </p>
                    <p className="font-display font-extrabold text-lg">
                      {child.streakDays}d
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                    Recent Skills Practised
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {child.recentSkills.map((sk) => (
                      <span
                        key={sk}
                        className="px-2.5 py-1 rounded-full bg-info-bg border border-primary/30 text-xs font-bold text-ink"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-gold-bg/60 border border-warm/40 text-xs font-bold text-ink flex items-start gap-2">
                  <MessageCircle className="w-4 h-4 text-warm shrink-0 mt-0.5" />
                  <span>{child.questionToAsk}</span>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Register Child Dialog */}
        <Dialog
          open={addOpen}
          onClose={() => setAddOpen(false)}
          title="Register a Child Account"
          description="Usernames are globally unique so no two learners ever overlap."
        >
          <form onSubmit={handleCreateChild} className="space-y-3.5">
            <div>
              <label htmlFor="c-name" className="block text-xs font-extrabold mb-1">
                Child&apos;s Name
              </label>
              <input
                id="c-name"
                type="text"
                required
                maxLength={40}
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="e.g. Hamza"
                className="w-full min-h-[44px] px-3 rounded-xl bg-surface-alt border-2 border-outline text-sm font-bold"
              />
            </div>

            <div>
              <label htmlFor="c-user" className="block text-xs font-extrabold mb-1">
                Unique Username (3–24 letters, numbers, or _)
              </label>
              <input
                id="c-user"
                type="text"
                required
                minLength={3}
                maxLength={24}
                pattern="[a-zA-Z0-9_]{3,24}"
                value={childUsername}
                onChange={(e) => setChildUsername(e.target.value)}
                placeholder="e.g. hamza_dev01"
                className="w-full min-h-[44px] px-3 rounded-xl bg-surface-alt border-2 border-outline text-sm font-bold"
              />
            </div>

            <div>
              <label htmlFor="c-email" className="block text-xs font-extrabold mb-1">
                Custom Email
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={childEmail}
                onChange={(e) => setChildEmail(e.target.value)}
                placeholder="e.g. hamza@family.example.com"
                className="w-full min-h-[44px] px-3 rounded-xl bg-surface-alt border-2 border-outline text-sm font-bold"
              />
            </div>

            <div>
              <label htmlFor="c-pass" className="block text-xs font-extrabold mb-1">
                Password (min 8 chars)
              </label>
              <input
                id="c-pass"
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={childPassword}
                onChange={(e) => setChildPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full min-h-[44px] px-3 rounded-xl bg-surface-alt border-2 border-outline text-sm font-bold"
              />
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {[4, 5, 6, 7, 8].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setChildGrade(g)}
                  className={`min-h-[40px] rounded-xl border-2 text-xs font-extrabold cursor-pointer ${
                    childGrade === g
                      ? "bg-primary text-primary-fg border-outline"
                      : "bg-surface-alt border-outline-subtle"
                  }`}
                >
                  Gr {g}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-6 gap-1.5">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setChildAvatar(opt.id)}
                  className={`p-1.5 rounded-xl border-2 flex justify-center cursor-pointer ${
                    childAvatar === opt.id
                      ? "border-primary bg-primary/15"
                      : "border-outline-subtle bg-surface-alt"
                  }`}
                >
                  <ChildAvatar avatarId={opt.id} size={32} />
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={addBusy}>
                {addBusy ? "Registering..." : "Create Child Account"}
              </Button>
            </div>
          </form>
        </Dialog>

        {/* Reset Child Password Only Dialog */}
        <Dialog
          open={Boolean(pwTarget)}
          onClose={() => setPwTarget(null)}
          title={pwTarget ? `Reset Password for ${pwTarget.name}` : "Reset Password"}
        >
          {pwTarget && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <p className="text-sm font-semibold text-ink-muted">
                Set a new password for <strong>@{pwTarget.username}</strong>.
              </p>
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                className="w-full min-h-[44px] px-3 rounded-xl bg-surface-alt border-2 border-outline text-sm font-bold"
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setPwTarget(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={pwBusy}>
                  {pwBusy ? "Saving..." : "Save New Password"}
                </Button>
              </div>
            </form>
          )}
        </Dialog>
      </main>
    </div>
  );
}
