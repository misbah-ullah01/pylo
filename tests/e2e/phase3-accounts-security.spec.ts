import { test, expect } from "@playwright/test";

test("Phase 3 E2E: Parent OTP sign-up, parental consent, child creation, Picture PIN unlock, export, cascading delete, and cross-family isolation", async ({
  browser,
}) => {
  const familyAContext = await browser.newContext();
  const pageA = await familyAContext.newPage();
  await pageA.setViewportSize({ width: 1366, height: 768 });

  // 1. Verify security headers on landing page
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

  // Resend button is disabled on 60s cooldown
  await expect(pageA.getByRole("button", { name: "Resend" })).toBeDisabled();

  await pageA.locator("#otp-code").fill(otpA);
  await pageA.getByRole("button", { name: /Verify & Continue/i }).click();
  await expect(pageA).toHaveURL(/\/profiles/);

  // 3. Give verifiable parental consent
  await expect(
    pageA.getByText("Parent Consent Before Creating a Child Profile"),
  ).toBeVisible();
  const boxes = pageA.getByRole("checkbox");
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await pageA.getByRole("button", { name: /Give Consent & Continue/i }).click();

  // 4. Add Child profile with 4-picture PIN
  await pageA.getByRole("button", { name: "Add Child" }).click();
  await pageA.locator("#child-nickname").fill("Hassan");
  await pageA.getByRole("button", { name: "Add Cat to PIN" }).click();
  await pageA.getByRole("button", { name: "Add Star to PIN" }).click();
  await pageA.getByRole("button", { name: "Add Mango to PIN" }).click();
  await pageA.getByRole("button", { name: "Add Robot to PIN" }).click();
  await pageA.getByRole("button", { name: "Create Child Profile" }).click();

  await expect(pageA.getByText("Hassan")).toBeVisible();

  // Grab Family A's child ID via Family A's own authenticated session
  const childrenARes = await pageA.request.get("/api/children");
  const childrenAData = await childrenARes.json();
  expect(childrenAData.children).toHaveLength(1);
  const hassanId = childrenAData.children[0].id as string;
  // Confirm pinHash is NEVER returned to the browser
  expect(JSON.stringify(childrenAData)).not.toContain("pinHash");
  expect(JSON.stringify(childrenAData)).not.toContain("scrypt");

  // 5. Unlock Hassan with Picture PIN -> navigates to /map
  await pageA.getByRole("button", { name: /Hassan/i }).click();
  const dialog = pageA.getByRole("dialog");
  await dialog.getByRole("button", { name: "Cat" }).click();
  await dialog.getByRole("button", { name: "Star" }).click();
  await dialog.getByRole("button", { name: "Mango" }).click();
  await dialog.getByRole("button", { name: "Robot" }).click();
  await expect(pageA).toHaveURL(/\/map/);

  // 6. Cross-family isolation: Family B signs in and CANNOT read/pin/delete Family A's child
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
    data: { pin: ["cat", "star", "mango", "robot"] },
  });
  expect(bPinAttempt.status()).toBe(404);

  const bDeleteAttempt = await pageB.request.delete(`/api/children/${hassanId}`);
  expect(bDeleteAttempt.status()).toBe(404);

  const bExport = await pageB.request.get("/api/parent/export");
  const bExportText = await bExport.text();
  expect(bExportText).not.toContain("Hassan");
  expect(bExportText).not.toContain(hassanId);
  await familyBContext.close();

  // 7. Parent A deletes Hassan from /parent -> permanently removed
  await pageA.goto("/parent", { waitUntil: "networkidle" });
  await pageA.getByRole("button", { name: /Delete Hassan's Profile/i }).click();
  await pageA.getByRole("button", { name: "Confirm Delete" }).click();
  await expect(
    pageA.getByText(/Permanently deleted Hassan's profile/i),
  ).toBeVisible();

  const afterDeleteRes = await pageA.request.get("/api/children");
  const afterDeleteData = await afterDeleteRes.json();
  expect(afterDeleteData.children).toHaveLength(0);

  await familyAContext.close();
});
