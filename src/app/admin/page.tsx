"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, ShieldAlert, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CURRICULUM_WORLDS, LESSONS_BY_ID } from "@/data/curriculum";

interface AuditEntry {
  id: number;
  actorRole: string;
  action: string;
  targetType: string;
  createdAt: string;
}

export default function AdminPage() {
  const [session, setSession] = useState<{
    authenticated: boolean;
    email?: string;
    role?: string;
    mfaVerified?: boolean;
  } | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadState = async () => {
    const res = await fetch("/api/auth/session");
    const data = await res.json();
    setSession(data);
    if (data.authenticated && data.role === "admin" && data.mfaVerified) {
      const logRes = await fetch("/api/admin/audit");
      if (logRes.ok) {
        const logJson = await logRes.json();
        setLogs(logJson.logs ?? []);
      }
    }
  };

  useEffect(() => {
    loadState();
  }, []);

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/auth/admin-mfa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: mfaCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "MFA verification failed.");
      return;
    }
    setMfaCode("");
    await loadState();
  };

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                MFA Protected • Admin Content Review
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
                Pylo Admin &amp; Curriculum Inspector
              </h1>
            </div>
          </div>

          {!session?.authenticated || session.role !== "admin" ? (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-ink-muted">
                Admin access requires signing in with an authorized admin email
                (e.g., <code>misbahu094@gmail.com</code>) and completing MFA.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-extrabold border-2 border-outline storybook-btn"
              >
                Go to Sign-In
              </Link>
            </div>
          ) : !session.mfaVerified ? (
            <form onSubmit={handleMfaSubmit} className="space-y-4 max-w-sm">
              <div className="p-3 rounded-[var(--radius-sm)] bg-gold-bg border-2 border-outline text-xs font-extrabold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                Enter your 6-digit authenticator code (local dev code: 123456).
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                aria-label="6-digit MFA code"
                className="w-full min-h-[48px] px-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline font-mono font-extrabold text-xl tracking-widest"
              />
              {error && (
                <p role="alert" className="text-sm font-extrabold text-danger">
                  {error}
                </p>
              )}
              <Button type="submit">Verify MFA</Button>
            </form>
          ) : (
            <div className="space-y-6">
              <p className="text-sm font-extrabold text-success">
                Admin MFA active ({session.email}). All 10 lessons below are
                unlocked for direct content inspection.
              </p>

              {/* Direct access to all curriculum modules & lessons */}
              <div className="space-y-4">
                <h2 className="text-xl font-display font-extrabold flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" aria-hidden="true" />
                  All Modules &amp; Lessons (Unrestricted Admin Preview)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {CURRICULUM_WORLDS.map((world) => (
                    <Card key={world.id} tone="alt" className="space-y-3">
                      <div>
                        <p className="text-xs font-extrabold uppercase text-ink-muted">
                          World {world.number} • {world.mode}
                        </p>
                        <h3 className="text-lg font-display font-extrabold">
                          {world.title}
                        </h3>
                      </div>
                      <ul className="space-y-2">
                        {world.lessonIds.map((id) => {
                          const lesson = LESSONS_BY_ID[id];
                          return (
                            <li key={id}>
                              <Link
                                href={`/lesson/${id}`}
                                className="block min-h-[44px] p-2.5 rounded-[var(--radius-sm)] bg-surface border-2 border-outline-subtle hover:border-primary text-xs font-extrabold"
                              >
                                {lesson.orderLabel}: {lesson.title}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </Card>
                  ))}
                </div>
              </div>

              {/* PII-free Audit Log */}
              <div className="space-y-2.5">
                <h2 className="text-xl font-display font-extrabold">
                  Security Audit Log (Zero PII)
                </h2>
                <ul className="space-y-2">
                  {logs.length === 0 ? (
                    <li className="text-sm text-ink-muted">
                      No audit events yet.
                    </li>
                  ) : (
                    logs.slice(0, 15).map((entry) => (
                      <li
                        key={entry.id}
                        className="p-3 rounded-[var(--radius-sm)] bg-surface-alt border border-outline-subtle flex flex-wrap justify-between gap-2 text-xs font-mono"
                      >
                        <span>
                          [{entry.actorRole}] <strong>{entry.action}</strong> (
                          {entry.targetType})
                        </span>
                        <span className="text-ink-muted">{entry.createdAt}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
