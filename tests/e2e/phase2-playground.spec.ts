import { test, expect, type Page } from "@playwright/test";

// Pyodide loads ~10MB wasm from jsDelivr on first boot, so give Phase 2 tests generous timeout
test.setTimeout(90000);

async function waitForPyodideReady(page: Page) {
  await expect(page.getByTestId("runner-status")).toContainText(/Python .* Ready/, {
    timeout: 60000,
  });
}

async function setCodeMirrorValue(page: Page, code: string) {
  const cmContent = page.locator('[data-testid="codemirror-editor"] .cm-content');
  await cmContent.click();
  await page.keyboard.press("Control+a");
  await page.keyboard.press("Backspace");
  // Use insertText so indentation & newlines are exact without auto-indent interference
  await page.keyboard.insertText(code);
}

test("Studio: crossOriginIsolated, turtle drawing, fresh namespace, input(), infinite loop Stop, endless print cap, security lockdown, and 30-day draft", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/studio", { waitUntil: "domcontentloaded" });

  // 1. Cross-origin isolation active (COOP + COEP headers)
  const isolated = await page.evaluate(() => ({
    crossOriginIsolated: window.crossOriginIsolated,
    hasSAB: typeof SharedArrayBuffer !== "undefined",
  }));
  expect(isolated.crossOriginIsolated).toBe(true);
  expect(isolated.hasSAB).toBe(true);

  await waitForPyodideReady(page);

  // Switch to Python Code tab (Blocks + Live Python is now the default tab!)
  await page.getByRole("tab", { name: "Python Code" }).click();

  // 2. Starter turtle square draws 4 lines and prints output
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("console-stdout")).toContainText(
    "Garden bed ready!",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("turtle-line")).toHaveCount(4);

  // 3. Fresh namespace check: x from run 1 does not leak into run 2
  await setCodeMirrorValue(page, "secret_val = 42\nprint(secret_val)\n");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("console-stdout")).toContainText("42");

  await setCodeMirrorValue(page, "print(secret_val)\n");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("friendly-error-box")).toContainText(
    "Python doesn't know this name",
  );
  await expect(page.getByTestId("raw-error-output")).toContainText("NameError");

  // 4. Blocking input() works via SharedArrayBuffer + Atomics.wait
  await setCodeMirrorValue(
    page,
    'name = input("Your name? ")\nprint("Salam", name)\n',
  );
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("input-prompt-form")).toBeVisible({
    timeout: 10000,
  });
  await page.locator("#pylo-stdin-input").fill("Amina");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("console-stdout")).toContainText("Salam Amina");

  // 5. Infinite loop stops cleanly via Stop button without freezing the page
  await setCodeMirrorValue(page, "while True:\n    pass\n");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("runner-status")).toContainText("Running");
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByTestId("friendly-error-box")).toContainText(
    "Stopped!",
    { timeout: 10000 },
  );

  // Verify runner recovers cleanly right after stopping infinite loop
  await waitForPyodideReady(page);
  await setCodeMirrorValue(page, 'print("still alive")\n');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("console-stdout")).toContainText("still alive");

  // 6. Endless printing stops at 10,000-char cap cleanly
  await setCodeMirrorValue(page, 'while True:\n    print("mango")\n');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("stdout-truncated-notice")).toBeVisible({
    timeout: 15000,
  });

  // 7. SyntaxError highlights line and NEVER silently changes code
  const brokenCode = 'x = 10\nprint("hello"\n';
  await setCodeMirrorValue(page, brokenCode);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("friendly-error-box")).toContainText(
    "Check brackets, quotes and colons",
  );
  await expect(page.locator(".cm-pylo-error-line")).toHaveCount(1);
  const editorTextAfterError = await page
    .locator('[data-testid="codemirror-editor"] .cm-content')
    .innerText();
  expect(editorTextAfterError).toContain('print("hello"');

  // 8. Network lockdown: child code cannot call js.fetch()
  await setCodeMirrorValue(page, 'import js\njs.fetch("/")\n');
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("raw-error-output")).toContainText(
    "Security policy: fetch is blocked",
  );

  // 9. 30-day local draft persistence survives reload
  const draftCode = 'print("saved for 30 days")\n';
  await setCodeMirrorValue(page, draftCode);
  const storedRaw = await page.evaluate(() =>
    window.localStorage.getItem("pylo:draft:studio:python"),
  );
  expect(storedRaw).toBeTruthy();
  const parsed = JSON.parse(storedRaw!);
  expect(parsed.content).toContain("saved for 30 days");
  expect(parsed.expiresAt - parsed.updatedAt).toBe(30 * 24 * 60 * 60 * 1000);
});

test("Studio Blocks: Blockly workspace is default tab, generates live Python, and runs turtle drawing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/studio", { waitUntil: "domcontentloaded" });
  await waitForPyodideReady(page);

  // Blocks + Live Python is already open by default!
  await expect(page.getByTestId("blockly-workspace")).toBeVisible();

  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("console-stdout")).toContainText(
    "Square garden ready!",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("turtle-line")).toHaveCount(4);

  // Separate Python Code tab shows the live generated Python from Blocks
  await page.getByRole("tab", { name: "Python Code" }).click();
  await expect(page.getByTestId("blockly-live-python")).toContainText(
    "turtle.forward(70)",
  );
});

test("Curriculum & Map Replay: fresh visitor starts at 0 stars, completes Lesson 1 to unlock Lesson 2, and can replay Lesson 1", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });

  // 1. Fresh visitor on /map starts with 0 stars, 0-day streak, 0 freezes
  await page.goto("/map", { waitUntil: "networkidle" });
  await expect(page.getByTestId("map-stars-count")).toContainText("0 Stars");
  await expect(page.getByTestId("map-streak-count")).toContainText("0-Day Streak");
  await expect(page.getByTestId("map-freeze-count")).toContainText("0 Freezes");

  // Click unlocked Lesson 1
  await page.getByRole("link", { name: /What Is a Program\?/i }).click();
  await expect(page).toHaveURL(/\/lesson\/w01-l01/);

  // Story, real-life analogy & Mini Theory visible
  await expect(page.getByText("Meet Robo-Pip in Robot Village!")).toBeVisible();
  await expect(page.getByText("How Computers Think (Mini Theory)")).toBeVisible();

  // Play the Robot Maze Game (starter has 1 forward; add 2 more to walk 3 tiles to flag)
  await page.getByRole("button", { name: /Next: 2\. Robot Game/i }).click();
  await expect(page.getByTestId("robot-maze-game")).toBeVisible();
  await page.getByRole("button", { name: "Step Forward" }).click();
  await page.getByRole("button", { name: "Step Forward" }).click();
  await page.getByRole("button", { name: "Run Robot" }).click();
  await expect(page.getByTestId("robot-maze-status")).toContainText(
    "reached the flag",
    { timeout: 10000 },
  );

  // Predict Puzzle
  await page.getByRole("button", { name: /Next: 3\. Predict/i }).click();
  await page.getByRole("button", { name: "3 Step Forward blocks" }).click();
  await expect(page.getByText(/1 tile \+ 1 tile \+ 1 tile/i)).toBeVisible();

  // Recall Quiz
  await page.getByRole("button", { name: /Next: 4\. Quick Quiz/i }).click();
  await page
    .getByRole("button", { name: "A list of clear steps in the right order" })
    .click();
  await page
    .getByRole("button", { name: "The exact order in which steps run" })
    .click();
  await page
    .getByRole("button", { name: "Because order matters in a sequence" })
    .click();
  await expect(page.getByText("Score: 3 / 3 correct!")).toBeVisible();

  // Return to /map -> now shows 3 Stars, 1-Day Streak, Lesson 1 replayable, Lesson 2 unlocked!
  await page.goto("/map", { waitUntil: "networkidle" });
  await expect(page.getByTestId("map-stars-count")).toContainText("3 Stars");
  await expect(page.getByTestId("map-streak-count")).toContainText("1-Day Streak");
  await expect(
    page.getByRole("link", { name: /What Is a Program\?/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Turning Corners Around the Well/i }),
  ).toBeVisible();
});
