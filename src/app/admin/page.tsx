"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  KeyRound,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ChildAvatar } from "@/components/ui/ChildAvatar";
import { Dialog } from "@/components/ui/Dialog";
import { CURRICULUM_WORLDS, LESSONS_BY_ID } from "@/data/curriculum";

interface AdminUserRow {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  grade: number;
  role: "student" | "parent" | "admin";
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
  lastActiveDate: string | null;
  createdAt: string;
}

interface AuditLogRow {
  id: number;
  actorId: string | null;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string | null;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const { loading: sessionLoading, authenticated, user } = useSession();

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [search, setSearch] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Change password dialog state
  const [pwTarget, setPwTarget] = useState<AdminUserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  // Delete user dialog state
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const isAdmin = authenticated && user?.role === "admin";

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const [usersRes, auditRes] = await Promise.all([
        fetch("/api/admin/users", { cache: "no-store" }),
        fetch("/api/admin/audit", { cache: "no-store" }),
      ]);
      if (!usersRes.ok) {
        const d = await usersRes.json().catch(() => ({}));
        setErrorMsg(d.error || "Admin access denied.");
        return;
      }
      const usersData = await usersRes.json();
      setUsers(usersData.users ?? []);
      if (auditRes.ok) {
        const auditData = await auditRes.json();
        setLogs(auditData.logs ?? []);
      }
    } catch {
      setErrorMsg("Could not load admin dashboard data.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    } else if (!sessionLoading) {
      setLoadingData(false);
    }
  }, [isAdmin, sessionLoading, loadAdminData]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, search]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwTarget) return;
    setPwBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${pwTarget.id}/password`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not update password.");
        return;
      }
      setStatusMsg(`Updated password for ${pwTarget.name} (${pwTarget.email}).`);
      setPwTarget(null);
      setNewPassword("");
      await loadAdminData();
    } finally {
      setPwBusy(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not delete account.");
        return;
      }
      setStatusMsg(
        `Permanently deleted ${deleteTarget.name} (${deleteTarget.email}) from the database.`,
      );
      setDeleteTarget(null);
      await loadAdminData();
    } finally {
      setDeleteBusy(false);
    }
  };

  if (sessionLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppHeader />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-12">
          <Card>
            <p className="font-bold text-ink-muted">Checking permissions...</p>
          </Card>
        </main>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <AppHeader />
        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-12">
          <Card className="space-y-4 text-center">
            <ShieldAlert className="w-12 h-12 text-danger mx-auto" />
            <h1 className="font-display font-extrabold text-2xl">
              403 — Access Denied
            </h1>
            <p className="text-sm font-semibold text-ink-muted">
              This page is restricted to the site administrator.
            </p>
            <Link href="/" className="inline-block">
              <Button variant="primary">Back to Home</Button>
            </Link>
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
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-danger mb-1">
              <ShieldAlert className="w-4 h-4" />
              Hidden Admin Control Center • {user.email}
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
              Admin Dashboard
            </h1>
          </div>
          <Button
            variant="secondary"
            size="md"
            onClick={() => void loadAdminData()}
            disabled={loadingData}
          >
            <RefreshCw
              className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`}
            />
            Refresh Data
          </Button>
        </section>

        {statusMsg && (
          <div
            role="status"
            className="p-3.5 rounded-[var(--radius-sm)] bg-success-soft border-2 border-success text-sm font-extrabold text-ink"
          >
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-[var(--radius-sm)] bg-danger-soft border-2 border-danger text-sm font-extrabold text-ink"
          >
            {errorMsg}
          </div>
        )}

        {/* Summary Stats */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="p-4 text-center">
            <p className="text-xs font-extrabold uppercase text-ink-muted">
              Registered Users
            </p>
            <p className="font-display font-extrabold text-3xl text-primary mt-1">
              {users.length}
            </p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-xs font-extrabold uppercase text-ink-muted">
              Total Stars Earned
            </p>
            <p className="font-display font-extrabold text-3xl text-warm mt-1">
              {users.reduce((sum, u) => sum + u.starsEarned, 0)}
            </p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-xs font-extrabold uppercase text-ink-muted">
              Lessons Completed
            </p>
            <p className="font-display font-extrabold text-3xl text-success mt-1">
              {users.reduce((sum, u) => sum + u.lessonsCompleted, 0)}
            </p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-xs font-extrabold uppercase text-ink-muted">
              Audit Events
            </p>
            <p className="font-display font-extrabold text-3xl text-ink mt-1">
              {logs.length}
            </p>
          </Card>
        </section>

        {/* Registered Users Management Table */}
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-extrabold text-xl flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              All Registered Users ({filteredUsers.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or email..."
                className="w-full min-h-[42px] pl-9 pr-3 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline text-sm font-bold text-ink"
              />
            </div>
          </div>

          {loadingData ? (
            <p className="text-sm font-bold text-ink-muted py-4">
              Loading registered users...
            </p>
          ) : filteredUsers.length === 0 ? (
            <p className="text-sm font-bold text-ink-muted py-4">
              No users match your search.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-outline-subtle text-xs font-extrabold uppercase text-ink-muted">
                    <th className="py-2.5 pr-3">User</th>
                    <th className="py-2.5 px-3">Role / Grade</th>
                    <th className="py-2.5 px-3">Progress</th>
                    <th className="py-2.5 px-3">Streak</th>
                    <th className="py-2.5 px-3">Joined</th>
                    <th className="py-2.5 pl-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isSelf = u.id === user.id;
                    return (
                      <tr
                        key={u.id}
                        className="border-b border-outline-subtle/70 hover:bg-surface-alt/60"
                      >
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <ChildAvatar avatarId={u.avatar} size={36} />
                            <div>
                              <p className="font-extrabold text-ink">
                                {u.name}{" "}
                                {isSelf && (
                                  <span className="text-xs text-primary">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="text-xs font-semibold text-ink-muted">
                                @{u.username} • {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-extrabold border ${
                              u.role === "admin"
                                ? "bg-danger-soft border-danger text-ink"
                                : "bg-surface-alt border-outline-subtle text-ink"
                            }`}
                          >
                            {u.role}
                          </span>
                          <span className="ml-2 text-xs font-bold text-ink-muted">
                            Grade {u.grade}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-extrabold inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-star fill-star" />
                            {u.starsEarned} / 198
                          </p>
                          <p className="text-xs font-semibold text-ink-muted">
                            {u.lessonsCompleted} / 66 lessons
                          </p>
                        </td>
                        <td className="py-3 px-3 font-bold">
                          {u.streakDays}d ({u.freezesLeft} freezes)
                        </td>
                        <td className="py-3 px-3 text-xs font-semibold text-ink-muted">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 pl-3">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="secondary"
                              size="md"
                              onClick={() => {
                                setPwTarget(u);
                                setNewPassword("");
                              }}
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              Password
                            </Button>
                            <Button
                              variant="danger"
                              size="md"
                              disabled={isSelf}
                              title={
                                isSelf
                                  ? "You cannot delete your own admin account"
                                  : `Delete ${u.email}`
                              }
                              onClick={() => setDeleteTarget(u)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Unrestricted Curriculum Inspector */}
        <Card className="space-y-4">
          <h2 className="font-display font-extrabold text-xl flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            Curriculum Inspector (All 13 Worlds • 66 Lessons Unlocked)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {CURRICULUM_WORLDS.map((w) => (
              <div
                key={w.id}
                className="p-3.5 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline-subtle space-y-2"
              >
                <p className="font-display font-extrabold text-base">
                  World {w.number}: {w.title}
                </p>
                <div className="space-y-1.5">
                  {w.lessonIds.map((lid) => {
                    const lesson = LESSONS_BY_ID[lid];
                    return (
                      <Link
                        key={lid}
                        href={`/lesson/${lid}`}
                        className="block px-2.5 py-1.5 rounded-lg bg-surface border border-outline-subtle hover:border-primary text-xs font-bold text-ink"
                      >
                        {lesson?.title ?? lid}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Security Audit Log */}
        <Card className="space-y-3">
          <h2 className="font-display font-extrabold text-xl">
            Security Audit Log (Latest {logs.length})
          </h2>
          {logs.length === 0 ? (
            <p className="text-sm font-semibold text-ink-muted">
              No audit events recorded yet.
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto space-y-1.5">
              {logs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-alt border border-outline-subtle text-xs font-bold"
                >
                  <span>
                    <span className="text-primary">{entry.action}</span>{" "}
                    <span className="text-ink-muted">
                      ({entry.actorRole} → {entry.targetType})
                    </span>
                  </span>
                  <span className="text-ink-muted font-mono">
                    {new Date(entry.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Change Password Modal */}
        <Dialog
          open={Boolean(pwTarget)}
          onClose={() => setPwTarget(null)}
          title={pwTarget ? `Change Password: ${pwTarget.name}` : "Change Password"}
        >
          {pwTarget && (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <p className="text-sm font-semibold text-ink-muted">
                Set a new password for <strong>{pwTarget.email}</strong>. Minimum
                8 characters.
              </p>
              <input
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                className="w-full min-h-[46px] px-3.5 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline text-sm font-bold text-ink"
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

        {/* Delete User Confirmation Modal */}
        <Dialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete User Account Permanently?"
        >
          {deleteTarget && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-ink-muted">
                This will permanently remove{" "}
                <strong className="text-ink">
                  {deleteTarget.name} ({deleteTarget.email})
                </strong>{" "}
                from authentication and wipe all their progress, streaks, and
                profile data from the database. This cannot be undone.
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={deleteBusy}
                  onClick={handleDeleteUser}
                >
                  {deleteBusy ? "Deleting..." : "Yes, Delete Permanently"}
                </Button>
              </div>
            </div>
          )}
        </Dialog>
      </main>
    </div>
  );
}
