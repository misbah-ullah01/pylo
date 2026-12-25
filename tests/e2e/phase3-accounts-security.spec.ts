import { expect, test, type Locator } from "@playwright/test";

/** Password boxes open when a person goes to them, so go there first. */
async function typePassword(box: Locator, password: string) {
  await box.click();
  await box.fill(password);
}

test.describe("PRIMM Accounts, Parent Control Panel, Unique Usernames & Admin Dashboard", () => {
  test("student signs up with unique username, starts at 0 stars, keeps session across tabs, and is blocked from /parent and /admin", async ({
    page,
  }) => {
    const ts = Date.now();
    const email = `student-${ts}@pylo.test`;
    const username = `zainab_${ts}`;

    await page.goto("/signup?mode=signup");
    await page.getByLabel("Your Name").fill("Zainab");
    await page.getByLabel(/Unique Username/i).fill(username);
    await page.getByLabel("Email Address").fill(email);
    await typePassword(page.getByLabel("Password", { exact: true }), "MySecretPass123!");
    await page
      .getByRole("button", { name: "Create Account", exact: true })
      .click();

    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
    await expect(page.getByText("Zainab's Coding Journey")).toBeVisible();
    await expect(page.getByText("0 ★", { exact: true })).toBeVisible();

    // Student must NOT see Parent Panel or Admin pill
    await expect(page.getByRole("link", { name: "Admin", exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Parent Panel" })).toHaveCount(0);

    // Switch tabs — session persists cleanly
    await page.getByRole("link", { name: "Lessons" }).click();
    await expect(page).toHaveURL(/\/map/);
    await expect(page.getByTestId("map-stars-count")).toContainText("0 Stars");
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();

    // Non-admin / non-parent API access is strictly 403 Forbidden
    const adminApiRes = await page.request.get("/api/admin/users");
    expect(adminApiRes.status()).toBe(403);
    const parentApiRes = await page.request.get("/api/parent/children");
    expect(parentApiRes.status()).toBe(403);
  });

  test("parent registers child with unique username, sees report, and resets child password", async ({
    page,
  }) => {
    const ts = Date.now();
    await page.goto("/signup?mode=signup");
    await page.getByRole("button", { name: "A parent" }).click();
    await page.getByLabel("Your Name").fill("Mrs. Khan");
    await page.getByLabel(/Unique Username/i).fill(`parent_khan_${ts}`);
    await page.getByLabel("Email Address").fill(`parent-${ts}@pylo.test`);
    await typePassword(page.getByLabel("Password", { exact: true }), "ParentSecret123!");
    await page.getByRole("button", { name: "Create Account", exact: true }).click();

    await expect(page).toHaveURL(/\/parent/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Family Learning Reports" })).toBeVisible();

    // Register a child
    await page.getByRole("button", { name: "Register Child" }).click();
    await page.getByLabel(/Child's Name/i).fill("Hamza");
    await page.getByLabel(/Unique Username/i).fill(`hamza_kid_${ts}`);
    await page.getByLabel(/Custom Email/i).fill(`hamza-${ts}@pylo.test`);
    await typePassword(page.getByLabel(/Password/i), "HamzaPass123!");
    await page.getByRole("button", { name: "Create Child Account" }).click();

    await expect(page.getByRole("status")).toContainText(`Registered Hamza (@hamza_kid_${ts})`);
    await expect(page.getByText(`@hamza_kid_${ts} •`)).toBeVisible();

    // Reset the child's password
    await page.getByRole("button", { name: "Reset Password" }).click();
    await typePassword(page.getByLabel("New password"), "HamzaNewPass456!");
    await page.getByRole("button", { name: "Save New Password" }).click();
    await expect(page.getByRole("status")).toContainText("Password updated for Hamza");
  });

  test("a password cannot be filled in unasked, and never carries over into a new account", async ({ page }) => {
    await page.goto("/signup");
    const box = page.getByLabel("Password", { exact: true });
    await expect(box).toHaveValue("");
    await expect(box).toHaveJSProperty("readOnly", true);

    await box.click();
    await box.pressSequentially("FromAnotherPlace1");
    await expect(box).toHaveValue("FromAnotherPlace1");

    await page.getByRole("button", { name: "Create an account" }).click();
    await expect(box).toHaveValue("");
    await expect(box).toHaveJSProperty("readOnly", true);
    await expect(box).toHaveAttribute("autocomplete", "new-password");
  });
});
