import { test, expect } from "@playwright/test";

test("Phase 3 E2E: Parent OTP sign-up, header updates, smooth nickname typing, 4-digit PIN, fresh 0-progress map, Parent Gate blocks child, and cross-family isolation", async ({
  browser,
}) => {
  const familyAContext = await browser.newContext();
  const pageA = await familyAContext.newPage();
  await pageA.setViewportSize({ width: 1366, height: 768 });

  // 1. Security headers on landing page
  const landingRes = await pageA.goto("/", { waitUntil: "networkidle" });
  expect(landingRes?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(landingRes?.headers()["x-frame-options"]).toBe("DENY");

  // 2. Parent A signs up with CAPTCHA + 6-digit email OTP
  await pageA.goto("/signup", { waitUntil: "networkidle" });
  const emailA = `familya-${Date.now()}@example.com`;
  await pageA.locator("#parent-email").fill(emailA);
  await pageA.getByRole("checkbox").check();
  await pageA.getByRole("button", { name: /Send 6-Digit Code/i }).click();

  await expect(pageA).toHaveURL(/\/verify/);
  const previewText = await pageA.getByTestId("local-otp-preview").innerText();
  const codeMatch = previewText.match(/\b(\d{6})\b/);
  expect(codeMatch).toBeTruthy();
  const otpA = codeMatch![1];

  await expect(pageA.getByRole("button", { name: "Resend" })).toBeDisabled();

  await pageA.locator("#otp-code").fill(otpA);
  await pageA.getByRole("button", { name: /Verify & Continue/i }).click();
  await expect(pageA).toHaveURL(/\/profiles/);

  // Header reflects signed-in Parent Mode (no "Parent Login" button!)
  await expect(pageA.getByRole("link", { name: "Parent Area" })).toBeVisible();
  await expect(pageA.getByRole("link", { name: "Parent Login" })).toHaveCount(0);

  // 3. Give verifiable parental consent & set 4-digit Parent Lock PIN
  const boxes = pageA.getByRole("checkbox");
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await pageA.locator("#parent-pin-setup").fill("9876");
  await pageA.getByRole("button", { name: /Give Consent & Continue/i }).click();

  // 4. Add Child with smooth continuous typing (verifies Dialog focus bug is fixed!) + 4-digit PIN
  await pageA.getByRole("button", { name: "Add Child" }).click();
  const nickInput = pageA.locator("#child-nickname");
  await nickInput.click();
  await pageA.keyboard.type("Hassan", { delay: 20 });
  await expect(nickInput).toHaveValue("Hassan");
  await pageA.locator("#child-pin").fill("2468");
  await pageA.getByRole("button", { name: "Create Child Profile" }).click();

  await expect(pageA.getByText("Hassan")).toBeVisible();

  const childrenARes = await pageA.request.get("/api/children");
  const childrenAData = await childrenARes.json();
  expect(childrenAData.children).toHaveLength(1);
  const hassanId = childrenAData.children[0].id as string;
  expect(JSON.stringify(childrenAData)).not.toContain("pinHash");
  expect(JSON.stringify(childrenAData)).not.toContain("scrypt");

  // 5. Unlock Hassan via 4-digit PIN keypad -> lands on /map in Child Mode
  await pageA.getByRole("button", { name: /Hassan/i }).click();
  const dialog = pageA.getByRole("dialog");
  await dialog.getByRole("button", { name: "2", exact: true }).click();
  await dialog.getByRole("button", { name: "4", exact: true }).click();
  await dialog.getByRole("button", { name: "6", exact: true }).click();
  await dialog.getByRole("button", { name: "8", exact: true }).click();
  await expect(pageA).toHaveURL(/\/map/);

  // Fresh child starts at 0 Stars, 0-Day Streak, 0 Freezes!
  await expect(pageA.getByTestId("map-stars-count")).toContainText("0 Stars");
  await expect(pageA.getByTestId("map-streak-count")).toContainText("0-Day Streak");
  await expect(pageA.getByTestId("map-freeze-count")).toContainText("0 Freezes");
  // Header shows Hassan's child pill + Parent Lock (NOT Parent Login)
  await expect(pageA.getByRole("link", { name: "Parent Lock" })).toBeVisible();
  await expect(pageA.getByRole("link", { name: "Parent Login" })).toHaveCount(0);

  // 6. Child CANNOT enter /parent or call parent APIs without Parent Re-Auth!
  await pageA.goto("/parent", { waitUntil: "networkidle" });
  await expect(pageA.getByTestId("parent-reauth-gate")).toBeVisible();
  const blockedExport = await pageA.request.get("/api/parent/export");
  expect(blockedExport.status()).toBe(403);
  const blockedDelete = await pageA.request.delete(`/api/children/${hassanId}`);
  expect(blockedDelete.status()).toBe(403);

  // Parent unlocks /parent instantly with their 4-digit Parent PIN ("9876")!
  await pageA.locator("#unlock-parent-pin").fill("9876");
  await pageA.getByRole("button", { name: "Unlock with PIN" }).click();
  await expect(pageA.getByText("Family Learning Overview")).toBeVisible();

  // 7. Cross-family isolation: Family B signs in and CANNOT touch Family A's child
  const familyBContext = await browser.newContext();
  const pageB = await familyBContext.newPage();
  const emailB = `familyb-${Date.now()}@example.com`;
  const reqB = await pageB.request.post("/api/auth/request-otp", {
    data: { email: emailB, captchaToken: "pylo-human-verified" },
  });
  const reqBJson = await reqB.json();
  const verB = await pageB.request.post("/api/auth/verify-otp", {
    data: { email: emailB, token: reqBJson.localPreviewCode },
  });
  expect(verB.ok()).toBe(true);

  const bPinAttempt = await pageB.request.post(`/api/children/${hassanId}/pin`, {
    data: { pin: "2468" },
  });
  expect(bPinAttempt.status()).toBe(404);

  const bDeleteAttempt = await pageB.request.delete(`/api/children/${hassanId}`);
  expect(bDeleteAttempt.status()).toBe(404);

  const bExport = await pageB.request.get("/api/parent/export");
  const bExportText = await bExport.text();
  expect(bExportText).not.toContain("Hassan");
  expect(bExportText).not.toContain(hassanId);
  await familyBContext.close();

  await familyAContext.close();
});
