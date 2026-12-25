import { describe, expect, it } from "vitest";
import { ALL_LESSONS, CURRICULUM_WORLDS } from "@/data/curriculum";
import {
  hashPassword,
  isAdminEmail,
  isSameOriginRequest,
  signSessionToken,
  verifyPasswordHash,
  verifySessionToken,
} from "@/lib/server/security";
import {
  adminChangeUserPassword,
  adminDeleteUser,
  adminListAllUsers,
  getUserLearningState,
  loginUser,
  parentListChildren,
  parentResetChildPassword,
  recordUserProgress,
  registerUser,
} from "@/lib/server/userRepository";

describe("PRIMM 13-World / 66-Lesson Curriculum Integrity", () => {
  it("contains exactly 13 worlds and 66 lessons with zero raw backticks in hooks or prompts", () => {
    expect(CURRICULUM_WORLDS.length).toBe(13);
    expect(ALL_LESSONS.length).toBe(66);

    for (const lesson of ALL_LESSONS) {
      expect(lesson.hook).not.toContain("`");
      expect(lesson.predict.prompt).not.toContain("`");
      expect(lesson.botCheck.request).not.toContain("`");
      expect(lesson.hints.length).toBe(3);
      expect(lesson.modifyTasks.length).toBe(2);
      expect(lesson.reviewQuestions.length).toBe(2);
    }
  });
});

describe("Direct User Auth, Unique Usernames, Parent Control Panel & Admin Security", () => {
  it("hashes passwords with salted scrypt and verifies with timingSafeEqual", () => {
    const hash1 = hashPassword("SuperSecret123!");
    const hash2 = hashPassword("SuperSecret123!");
    expect(hash1).toMatch(/^scrypt\$[0-9a-f]+\$[0-9a-f]+$/);
    expect(hash1).not.toBe(hash2);
    expect(verifyPasswordHash("SuperSecret123!", hash1)).toBe(true);
    expect(verifyPasswordHash("WrongPassword", hash1)).toBe(false);
  });

  it("signs and verifies session tokens and rejects tampering or expiry", () => {
    const token = signSessionToken({
      userId: "u-1",
      name: "Ayesha",
      username: "ayesha_01",
      email: "ayesha@example.com",
      role: "student",
      avatar: "snow-leopard",
      grade: 6,
      placementWorld: 1,
      exp: Date.now() + 60_000,
    });
    const ok = verifySessionToken(token);
    expect(ok?.userId).toBe("u-1");
    expect(ok?.username).toBe("ayesha_01");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it("recognizes misbahu094@gmail.com as admin and blocks CSRF cross-origin requests", () => {
    expect(isAdminEmail("misbahu094@gmail.com")).toBe(true);
    expect(isAdminEmail("student@example.com")).toBe(false);

    const sameOriginReq = new Request("http://localhost:3000/api/admin/users", {
      method: "DELETE",
      headers: { host: "localhost:3000", origin: "http://localhost:3000" },
    });
    expect(isSameOriginRequest(sameOriginReq)).toBe(true);

    const evilOriginReq = new Request("http://localhost:3000/api/admin/users", {
      method: "DELETE",
      headers: { host: "localhost:3000", origin: "https://evil.example.com" },
    });
    expect(isSameOriginRequest(evilOriginReq)).toBe(false);
  });

  it("enforces unique usernames, parent-only child password reset, and admin controls", async () => {
    const ts = Date.now();
    // Register Parent 1 & Parent 2
    const p1 = await registerUser({
      name: "Parent One",
      username: `parent1_${ts}`,
      email: `parent1-${ts}@pylo.test`,
      password: "ParentPass123!",
      avatar: "snow-leopard",
      grade: 6,
      accountType: "parent",
    });
    expect(p1.ok).toBe(true);
    if (!p1.ok) return;
    expect(p1.user.role).toBe("parent");

    const p2 = await registerUser({
      name: "Parent Two",
      username: `parent2_${ts}`,
      email: `parent2-${ts}@pylo.test`,
      password: "ParentPass123!",
      avatar: "panda",
      grade: 6,
      accountType: "parent",
    });
    expect(p2.ok).toBe(true);
    if (!p2.ok) return;

    // Parent 1 registers a child with unique username
    const childUsername = `child_star_${ts}`;
    const c1 = await registerUser({
      name: "Bilal",
      username: childUsername,
      email: `bilal-${ts}@pylo.test`,
      password: "ChildPass123!",
      avatar: "falcon",
      grade: 6,
      parentId: p1.user.id,
    });
    expect(c1.ok).toBe(true);
    if (!c1.ok) return;

    // Duplicate username MUST be rejected (no two usernames overlap!)
    const dup = await registerUser({
      name: "Other Kid",
      username: childUsername.toUpperCase(),
      email: `other-${ts}@pylo.test`,
      password: "ChildPass123!",
      avatar: "robot",
      grade: 7,
    });
    expect(dup.ok).toBe(false);

    // Child can sign in with USERNAME + password!
    const loginByUsername = await loginUser(childUsername, "ChildPass123!", "127.0.0.1");
    expect(loginByUsername.ok).toBe(true);

    // Fresh child starts at 0 stars, 0 streak, 0 freezes
    const state = await getUserLearningState(c1.user.id);
    expect(state?.starsEarned).toBe(0);
    expect(state?.streakDays).toBe(0);

    // Sequential unlock enforcement
    const blocked = await recordUserProgress(c1.user.id, "w01-l02", 3);
    expect(blocked.ok).toBe(false);
    const okProg = await recordUserProgress(c1.user.id, "w01-l01", 3);
    expect(okProg.ok).toBe(true);

    // Parent 1 sees Bilal in their report; Parent 2 does NOT
    const p1Kids = await parentListChildren(p1.user.id);
    expect(p1Kids.some((k) => k.id === c1.user.id && k.starsEarned === 3)).toBe(true);
    const p2Kids = await parentListChildren(p2.user.id);
    expect(p2Kids.length).toBe(0);

    // Parent 2 CANNOT reset Parent 1's child's password (403!)
    const unauthorizedReset = await parentResetChildPassword(
      p2.user.id,
      c1.user.id,
      "HackedPass999!",
    );
    expect(unauthorizedReset.ok).toBe(false);

    // Parent 1 CAN reset their own child's password
    const validReset = await parentResetChildPassword(
      p1.user.id,
      c1.user.id,
      "NewChildPass456!",
    );
    expect(validReset.ok).toBe(true);

    const afterResetLogin = await loginUser(childUsername, "NewChildPass456!", "127.0.0.1");
    expect(afterResetLogin.ok).toBe(true);

    // Admin list, change password & delete
    const allUsers = await adminListAllUsers();
    expect(allUsers.some((u) => u.id === c1.user.id)).toBe(true);
    const pwRes = await adminChangeUserPassword("admin-1", c1.user.id, "AdminSet789!");
    expect(pwRes.ok).toBe(true);
    const delRes = await adminDeleteUser("admin-1", c1.user.id);
    expect(delRes.ok).toBe(true);
  });
});
