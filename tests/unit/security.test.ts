import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { FamilySecurityStore } from "@/lib/server/familyStore";
import {
  OTP_EXPIRY_MS,
  OTP_RESEND_COOLDOWN_MS,
  PIN_LOCKOUT_MS,
  hashChildPin,
  verifyChildPinHash,
} from "@/lib/server/security";

describe("Phase 3 Security: 4-Digit PIN hashing & lockout", () => {
  it("hashes 4-digit PINs with unique salts and verifies accurately", () => {
    const h1 = hashChildPin("2468");
    const h2 = hashChildPin("2468");
    expect(h1).toMatch(/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{64}$/);
    expect(h1).not.toBe(h2);
    expect(h1).not.toContain("2468");
    expect(verifyChildPinHash("2468", h1)).toBe(true);
    expect(verifyChildPinHash("9999", h1)).toBe(false);
  });

  it("locks out child profile for 15 minutes after 5 wrong PIN tries", () => {
    const store = new FamilySecurityStore();
    const t0 = 1_700_000_000_000;
    const parent = store.ensureParent("lockout@example.com");
    store.recordConsent(parent.id, "email-otp");
    const created = store.createChild(parent.id, {
      nickname: "Zara",
      avatar: "panda",
      grade: 5,
      pin: "1357",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    for (let i = 0; i < 4; i++) {
      const res = store.verifyChildPin(parent.id, created.child.id, "0000", t0);
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.status).toBe(401);
    }

    const fifth = store.verifyChildPin(parent.id, created.child.id, "0000", t0);
    expect(fifth.ok).toBe(false);
    if (!fifth.ok) expect(fifth.status).toBe(423);

    const duringLock = store.verifyChildPin(
      parent.id,
      created.child.id,
      "1357",
      t0 + 60_000,
    );
    expect(duringLock.ok).toBe(false);
    if (!duringLock.ok) expect(duringLock.status).toBe(423);

    const afterLock = store.verifyChildPin(
      parent.id,
      created.child.id,
      "1357",
      t0 + PIN_LOCKOUT_MS + 1,
    );
    expect(afterLock.ok).toBe(true);
  });
});

describe("Phase 3 Security: Fresh child zero progress, prerequisites & earned streak freezes", () => {
  it("starts fresh children at 0 stars/streak/freezes, enforces unlocks, and awards freezes on 3-day streak or Boss", () => {
    const store = new FamilySecurityStore();
    const parent = store.ensureParent("fresh@example.com");
    store.recordConsent(parent.id, "email-otp");
    const created = store.createChild(parent.id, {
      nickname: "Bilal",
      avatar: "falcon",
      grade: 6,
      pin: "4321",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // Fresh account starts at ZERO
    expect(created.child.starsEarned).toBe(0);
    expect(created.child.lessonsCompleted).toBe(0);
    expect(created.child.streakDays).toBe(0);
    expect(created.child.freezesLeft).toBe(0);

    // Jumping ahead to w01-l02 before w01-l01 is blocked (403)
    const jump = store.recordProgress(
      parent.id,
      created.child.id,
      "w01-l02",
      3,
      new Date("2026-12-01T10:00:00Z"),
    );
    expect(jump.ok).toBe(false);
    if (!jump.ok) expect(jump.status).toBe(403);

    // Day 1: complete w01-l01 -> streak 1, freezes 0
    const d1 = store.recordProgress(
      parent.id,
      created.child.id,
      "w01-l01",
      3,
      new Date("2026-12-01T10:00:00Z"),
    );
    expect(d1.ok).toBe(true);
    if (d1.ok) {
      expect(d1.state.streakDays).toBe(1);
      expect(d1.state.freezesLeft).toBe(0);
    }

    // Day 2: complete w01-l02 -> streak 2, freezes 0
    const d2 = store.recordProgress(
      parent.id,
      created.child.id,
      "w01-l02",
      3,
      new Date("2026-12-02T10:00:00Z"),
    );
    expect(d2.ok).toBe(true);
    if (d2.ok) {
      expect(d2.state.streakDays).toBe(2);
      expect(d2.state.freezesLeft).toBe(0);
    }

    // Day 3: complete w01-l03 -> streak 3 earns +1 Streak Freeze!
    const d3 = store.recordProgress(
      parent.id,
      created.child.id,
      "w01-l03",
      3,
      new Date("2026-12-03T10:00:00Z"),
    );
    expect(d3.ok).toBe(true);
    if (d3.ok) {
      expect(d3.state.streakDays).toBe(3);
      expect(d3.state.freezesLeft).toBe(1);
    }

    // Completing Boss Project w01-boss earns +1 more Streak Freeze!
    const boss = store.recordProgress(
      parent.id,
      created.child.id,
      "w01-boss",
      3,
      new Date("2026-12-03T11:00:00Z"),
    );
    expect(boss.ok).toBe(true);
    if (boss.ok) {
      expect(boss.state.freezesLeft).toBe(2);
    }
  });
});

describe("Phase 3 Security: OTP abuse limits & expiry", () => {
  it("enforces 60s resend cooldown, 10-minute expiry, and rate limits", () => {
    const store = new FamilySecurityStore();
    const t0 = 1_700_000_000_000;

    const first = store.requestOtp("mom@example.com", "10.0.0.1", t0);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const tooSoon = store.requestOtp("mom@example.com", "10.0.0.1", t0 + 10_000);
    expect(tooSoon.ok).toBe(false);
    if (!tooSoon.ok) expect(tooSoon.status).toBe(429);

    const expired = store.verifyOtp(
      "mom@example.com",
      first.devCode,
      t0 + OTP_EXPIRY_MS + 1,
    );
    expect(expired.ok).toBe(false);

    let t = t0;
    for (let i = 0; i < 4; i++) {
      t += OTP_RESEND_COOLDOWN_MS + 1000;
      const r = store.requestOtp("mom@example.com", "10.0.0.1", t);
      expect(r.ok).toBe(true);
    }
    const sixth = store.requestOtp(
      "mom@example.com",
      "10.0.0.1",
      t + OTP_RESEND_COOLDOWN_MS + 1000,
    );
    expect(sixth.ok).toBe(false);
    if (!sixth.ok) expect(sixth.status).toBe(429);
  });
});

describe("Phase 3 Security: Multi-family isolation, consent & cascading deletion", () => {
  it("blocks child creation without parental consent, isolates families, and cascades deletion", () => {
    const store = new FamilySecurityStore();
    const familyA = store.ensureParent("familyA@example.com");
    const familyB = store.ensureParent("familyB@example.com");

    const noConsent = store.createChild(familyA.id, {
      nickname: "Ali",
      avatar: "falcon",
      grade: 6,
      pin: "1122",
    });
    expect(noConsent.ok).toBe(false);
    if (!noConsent.ok) expect(noConsent.status).toBe(403);

    store.recordConsent(familyA.id, "verified-email-otp");
    const createdA = store.createChild(familyA.id, {
      nickname: "Ali",
      avatar: "falcon",
      grade: 6,
      pin: "1122",
    });
    expect(createdA.ok).toBe(true);
    if (!createdA.ok) return;

    store.recordProgress(familyA.id, createdA.child.id, "w01-l01", 3);

    expect(store.listChildrenForParent(familyB.id)).toHaveLength(0);
    expect(store.verifyChildPin(familyB.id, createdA.child.id, "1122").ok).toBe(
      false,
    );
    expect(
      store.recordProgress(familyB.id, createdA.child.id, "w01-l01", 3).ok,
    ).toBe(false);
    expect(store.deleteChild(familyB.id, createdA.child.id).ok).toBe(false);

    const exportB = store.exportFamilyData(familyB.id);
    expect(JSON.stringify(exportB)).not.toContain("Ali");
    expect(JSON.stringify(exportB)).not.toContain(createdA.child.id);

    expect(store.getAuditLogsForAdmin(familyA.id)).toBeNull();

    expect(store.deleteChild(familyA.id, createdA.child.id).ok).toBe(true);
    expect(store.listChildrenForParent(familyA.id)).toHaveLength(0);
    const exportAAfter = store.exportFamilyData(familyA.id);
    expect(exportAAfter?.children).toHaveLength(0);
    expect(exportAAfter?.progress).toHaveLength(0);
    expect(exportAAfter?.streaks).toHaveLength(0);
  });
});

describe("Phase 3 Security: No server secrets in client code", () => {
  it("never references server-only secrets in client components", () => {
    const forbidden = [
      "SUPABASE_SERVICE_ROLE_KEY",
      "TURNSTILE_SECRET_KEY",
      "PYLO_SESSION_SECRET",
    ];
    const srcRoot = path.join(process.cwd(), "src");

    function walk(dir: string): string[] {
      const files: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) files.push(...walk(full));
        else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
          files.push(full);
        }
      }
      return files;
    }

    for (const file of walk(srcRoot)) {
      const content = fs.readFileSync(file, "utf8");
      const isClient =
        content.startsWith('"use client"') || content.startsWith("'use client'");
      if (isClient) {
        for (const secret of forbidden) {
          expect(content, `${file} must not reference ${secret}`).not.toContain(
            secret,
          );
        }
      }
      expect(content).not.toContain("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE");
    }
  });
});
