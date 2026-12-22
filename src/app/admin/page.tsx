"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card className="space-y-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                MFA Protected
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
                Pylo Admin &amp; Security Audit
              </h1>
            </div>
          </div>

          {!session?.authenticated || session.role !== "admin" ? (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-ink-muted">
                Admin access requires signing in with an authorized admin email
                and completing Multi-Factor Authentication (MFA).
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
            <div className="space-y-3">
              <p className="text-sm font-extrabold text-success">
                Admin MFA active. Audit logs contain zero PII.
              </p>
              <ul className="space-y-2">
                {logs.length === 0 ? (
                  <li className="text-sm text-ink-muted">No audit events yet.</li>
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
          )}
        </Card>
      </main>
    </div>
  );
}
