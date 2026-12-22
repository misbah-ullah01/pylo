import { describe, expect, it } from "vitest";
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
  recordUserProgress,
  registerUser,
} from "@/lib/server/userRepository";

describe("Direct User Auth & Admin Security", () => {
  it("hashes passwords with salted scrypt and verifies with timingSafeEqual", () => {
    const hash1 = hashPassword("SuperSecret123!");
    const hash2 = hashPassword("SuperSecret123!");
    expect(hash1).toMatch(/^scrypt\$[0-9a-f]+\$[0-9a-f]+$/);
    expect(hash1).not.toBe(hash2); // random salt each time
    expect(verifyPasswordHash("SuperSecret123!", hash1)).toBe(true);
    expect(verifyPasswordHash("WrongPassword", hash1)).toBe(false);
  });

  it("signs and verifies session tokens and rejects tampering or expiry", () => {
    const token = signSessionToken({
      userId: "u-1",
      name: "Ayesha",
      email: "ayesha@example.com",
      role: "student",
      avatar: "snow-leopard",
      grade: 5,
      exp: Date.now() + 60_000,
    });
    const ok = verifySessionToken(token);
    expect(ok?.userId).toBe("u-1");
    expect(ok?.role).toBe("student");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();

    const expired = signSessionToken({
      userId: "u-1",
      name: "Ayesha",
      email: "ayesha@example.com",
      role: "student",
      avatar: "snow-leopard",
      grade: 5,
      exp: Date.now() - 1000,
    });
    expect(verifySessionToken(expired)).toBeNull();
  });

  it("recognizes misbahu094@gmail.com as admin and blocks CSRF cross-origin requests", () => {
    expect(isAdminEmail("misbahu094@gmail.com")).toBe(true);
    expect(isAdminEmail("MISBAHU094@GMAIL.COM")).toBe(true);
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

  it("registers fresh students at 0 stars/streak/freezes and supports admin password change & deletion", async () => {
    const studentEmail = `student-${Date.now()}@pylo.test`;
    const adminEmail = "misbahu094@gmail.com";

    const regStudent = await registerUser({
      name: "Bilal",
      email: studentEmail,
      password: "Password123!",
      avatar: "falcon",
      grade: 5,
    });
    expect(regStudent.ok).toBe(true);
    if (!regStudent.ok) return;
    expect(regStudent.user.role).toBe("student");

    const state = await getUserLearningState(regStudent.user.id);
    expect(state?.starsEarned).toBe(0);
    expect(state?.streakDays).toBe(0);
    expect(state?.freezesLeft).toBe(0);

    // Server-side prerequisite enforcement: cannot jump straight to w01-l02
    const blocked = await recordUserProgress(regStudent.user.id, "w01-l02", 3);
    expect(blocked.ok).toBe(false);

    // Completing w01-l01 succeeds
    const okProg = await recordUserProgress(regStudent.user.id, "w01-l01", 3);
    expect(okProg.ok).toBe(true);
    if (okProg.ok) {
      expect(okProg.state.starsEarned).toBe(3);
      expect(okProg.state.streakDays).toBe(1);
    }

    // Register admin
    const regAdmin = await registerUser({
      name: "Misbah",
      email: adminEmail,
      password: "AdminPassword123!",
      avatar: "snow-leopard",
      grade: 7,
    });
    const adminId = regAdmin.ok ? regAdmin.user.id : "admin-existing";

    // Admin lists all users
    const allUsers = await adminListAllUsers();
    expect(allUsers.some((u) => u.email === studentEmail)).toBe(true);

    // Admin changes student's password
    const pwRes = await adminChangeUserPassword(
      adminId,
      regStudent.user.id,
      "NewSecret456!",
    );
    expect(pwRes.ok).toBe(true);

    const oldLogin = await loginUser(studentEmail, "Password123!", "127.0.0.1");
    expect(oldLogin.ok).toBe(false);

    const newLogin = await loginUser(studentEmail, "NewSecret456!", "127.0.0.1");
    expect(newLogin.ok).toBe(true);

    // Admin cannot delete self
    const selfDel = await adminDeleteUser(adminId, adminId);
    expect(selfDel.ok).toBe(false);

    // Admin deletes student completely
    const delRes = await adminDeleteUser(adminId, regStudent.user.id);
    expect(delRes.ok).toBe(true);

    const afterDel = await loginUser(studentEmail, "NewSecret456!", "127.0.0.1");
    expect(afterDel.ok).toBe(false);
  });
});
