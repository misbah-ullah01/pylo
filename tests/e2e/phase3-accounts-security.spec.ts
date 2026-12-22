import { expect, test } from "@playwright/test";

test.describe("Direct User Accounts, Zero-Flicker Session & Hidden Admin Dashboard", () => {
  test("student signs up with Name/Email/Password, starts at 0 stars, keeps session across tabs, and is blocked from /admin", async ({
    page,
  }) => {
    const email = `student-${Date.now()}@pylo.test`;

    await page.goto("/signup");
    await page.getByRole("tab", { name: "Create Account" }).click();
    await page.getByLabel("Your Name").fill("Zainab");
    await page.getByLabel("Email Address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("MySecretPass123!");
    await page
      .getByRole("button", { name: /Create Account & Start Learning/i })
      .click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
    await expect(page.getByText("Zainab's Coding Journey")).toBeVisible();
    await expect(page.getByText("0 ★", { exact: true })).toBeVisible();

    // Regular user must NOT see Admin pill in header
    await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);

    // Switch tabs — session must persist without flashing "Sign In"
    await page.getByRole("link", { name: "World Map" }).first().click();
    await expect(page).toHaveURL(/\/map/);
    await expect(page.getByTestId("map-stars-count")).toContainText("0 Stars");
    await expect(page.getByTestId("map-streak-count")).toContainText(
      "0-Day Streak",
    );
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();

    // Non-admin API access to /api/admin/users is strictly 403 Forbidden
    const adminApiRes = await page.request.get("/api/admin/users");
    expect(adminApiRes.status()).toBe(403);

    // Non-admin visiting /admin sees 403 Access Denied
    await page.goto("/admin");
    await expect(page.getByText("403 — Access Denied")).toBeVisible();
  });

  test("admin misbahu094@gmail.com unlocks hidden Admin Dashboard, sees users, changes password, and deletes account", async ({
    page,
    request,
  }) => {
    // Seed a student account via API
    const studentEmail = `target-${Date.now()}@pylo.test`;
    const seedRes = await request.post("/api/auth/signup", {
      data: {
        name: "Hamza",
        email: studentEmail,
        password: "OldPassword123!",
        avatar: "panda",
        grade: 6,
      },
    });
    expect(seedRes.status()).toBe(201);

    // Sign up/in as admin misbahu094@gmail.com
    await page.goto("/signup");
    await page.getByRole("tab", { name: "Create Account" }).click();
    await page.getByLabel("Your Name").fill("Misbah Admin");
    await page.getByLabel("Email Address").fill("misbahu094@gmail.com");
    await page.getByLabel("Password", { exact: true }).fill("AdminPass123!");
    await page
      .getByRole("button", { name: /Create Account & Start Learning/i })
      .click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });

    // Hidden Admin button is now unlocked in the header!
    const adminLink = page.getByRole("link", { name: "Admin", exact: true });
    await expect(adminLink).toBeVisible();
    await adminLink.click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText("Admin Dashboard")).toBeVisible();
    await expect(page.getByText(studentEmail)).toBeVisible();

    // Change Hamza's password from Admin Dashboard
    const row = page.locator("tr", { hasText: studentEmail });
    await row.getByRole("button", { name: "Password" }).click();
    await page.getByPlaceholder("New password (min 8 chars)").fill("ResetPass999!");
    await page.getByRole("button", { name: "Save New Password" }).click();
    await expect(
      page.getByText(`Updated password for Hamza (${studentEmail}).`),
    ).toBeVisible();

    // Delete Hamza permanently from Admin Dashboard
    await row.getByRole("button", { name: "Delete" }).click();
    await page.getByRole("button", { name: "Yes, Delete Permanently" }).click();
    await expect(
      page.getByText(
        `Permanently deleted Hamza (${studentEmail}) from the database.`,
      ),
    ).toBeVisible();
    await expect(page.locator("tr", { hasText: studentEmail })).toHaveCount(0);
  });
});
