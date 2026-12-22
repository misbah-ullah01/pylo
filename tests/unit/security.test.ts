import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { FamilySecurityStore } from "@/lib/server/familyStore";
import {
  OTP_EXPIRY_MS,
  OTP_RESEND_COOLDOWN_MS,
  PIN_LOCKOUT_MS,
  hashPicturePin,
  verifyPicturePin,
} from "@/lib/server/security";

describe("Phase 3 Security: Picture PIN hashing & lockout", () => {
  it("hashes 4-picture PINs with unique salts and verifies accurately", () => {
    const h1 = hashPicturePin(["cat", "star", "mango", "robot"]);
    const h2 = hashPicturePin(["cat", "star", "mango", "robot"]);
    expect(h1).toMatch(/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{64}$/);
    expect(h1).not.toBe(h2); // Unique random salt per hash
    expect(h1).not.toContain("cat");
    expect(verifyPicturePin(["cat", "star", "mango", "robot"], h1)).toBe(true);
    expect(verifyPicturePin(["cat", "star", "mango", "guitar"], h1)).toBe(false);
  });

  it("locks out child profile for 15 minutes after 5 wrong picture PIN tries", () => {
    const store = new FamilySecurityStore();
    const t0 = 1_700_000_000_000;
    const parent = store.ensureParent("lockout@example.com");
    store.recordConsent(parent.id, "email-otp");
    const created = store.createChild(parent.id, {
      nickname: "Zara",
      avatar: "panda",
      grade: 5,
      pin: ["cat", "cat", "star", "star"],
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // 4 wrong attempts -> 401
    for (let i = 0; i < 4; i++) {
      const res = store.verifyChildPin(
        parent.id,
        created.child.id,
        ["robot", "robot", "robot", "robot"],
        t0,
      );
      expect(res.ok).toBe(false);
      if (!res.ok) expect(res.status).toBe(401);
    }

    // 5th wrong attempt -> 423 locked
    const fifth = store.verifyChildPin(
      parent.id,
      created.child.id,
      ["robot", "robot", "robot", "robot"],
      t0,
    );
    expect(fifth.ok).toBe(false);
    if (!fifth.ok) expect(fifth.status).toBe(423);

    // Even the CORRECT PIN is rejected during lockout
    const duringLock = store.verifyChildPin(
      parent.id,
      created.child.id,
      ["cat", "cat", "star", "star"],
      t0 + 60_000,
    );
    expect(duringLock.ok).toBe(false);
    if (!duringLock.ok) expect(duringLock.status).toBe(423);

    // After 15 minutes, correct PIN unlocks cleanly
    const afterLock = store.verifyChildPin(
      parent.id,
      created.child.id,
      ["cat", "cat", "star", "star"],
      t0 + PIN_LOCKOUT_MS + 1,
    );
    expect(afterLock.ok).toBe(true);
  });
});

describe("Phase 3 Security: OTP abuse limits & expiry", () => {
  it("enforces 60s resend cooldown, 10-minute expiry, and rate limits", () => {
    const store = new FamilySecurityStore();
    const t0 = 1_700_000_000_000;

    const first = store.requestOtp("mom@example.com", "10.0.0.1", t0);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    // Immediate resend blocked by 60s cooldown
    const tooSoon = store.requestOtp("mom@example.com", "10.0.0.1", t0 + 10_000);
    expect(tooSoon.ok).toBe(false);
    if (!tooSoon.ok) expect(tooSoon.status).toBe(429);

    // Code expires after 10 minutes
    const expired = store.verifyOtp(
      "mom@example.com",
      first.devCode,
      t0 + OTP_EXPIRY_MS + 1,
    );
    expect(expired.ok).toBe(false);

    // 5 requests total in 15-min window -> 6th blocked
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

    // Consent required before creating child
    const noConsent = store.createChild(familyA.id, {
      nickname: "Ali",
      avatar: "falcon",
      grade: 6,
      pin: ["mango", "mango", "star", "star"],
    });
    expect(noConsent.ok).toBe(false);
    if (!noConsent.ok) expect(noConsent.status).toBe(403);

    // Family A gives consent and creates child + progress
    store.recordConsent(familyA.id, "verified-email-otp");
    const createdA = store.createChild(familyA.id, {
      nickname: "Ali",
      avatar: "falcon",
      grade: 6,
      pin: ["mango", "mango", "star", "star"],
    });
    expect(createdA.ok).toBe(true);
    if (!createdA.ok) return;

    store.recordProgress(familyA.id, createdA.child.id, "w01-l01", 3);

    // Family B CANNOT see, verify PIN on, mutate, export, or delete Family A's child
    expect(store.listChildrenForParent(familyB.id)).toHaveLength(0);
    expect(
      store.verifyChildPin(familyB.id, createdA.child.id, [
        "mango",
        "mango",
        "star",
        "star",
      ]).ok,
    ).toBe(false);
    expect(
      store.recordProgress(familyB.id, createdA.child.id, "w01-l01", 3).ok,
    ).toBe(false);
    expect(store.deleteChild(familyB.id, createdA.child.id).ok).toBe(false);

    const exportB = store.exportFamilyData(familyB.id);
    expect(JSON.stringify(exportB)).not.toContain("Ali");
    expect(JSON.stringify(exportB)).not.toContain(createdA.child.id);

    // Non-admin cannot read audit log
    expect(store.getAuditLogsForAdmin(familyA.id)).toBeNull();

    // Family A deletes child -> cascades cleanly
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
      const isClient = content.startsWith('"use client"') || content.startsWith("'use client'");
      if (isClient) {
        for (const secret of forbidden) {
          expect(content, `${file} must not reference ${secret}`).not.toContain(secret);
        }
      }
      expect(content).not.toContain("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE");
    }
  });
});
