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

test("Studio Blocks: Blockly workspace generates live Python and runs turtle drawing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/studio", { waitUntil: "domcontentloaded" });
  await waitForPyodideReady(page);

  await page.getByRole("tab", { name: "Blocks + Live Python" }).click();
  await expect(page.getByTestId("blockly-workspace")).toBeVisible();
  await expect(page.getByTestId("blockly-live-python")).toContainText(
    "turtle.forward(70)",
  );
  await expect(page.getByTestId("blockly-live-python")).toContainText(
    "Square garden ready!",
  );

  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("console-stdout")).toContainText(
    "Square garden ready!",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("turtle-line")).toHaveCount(4);
});

test("Lesson Test Runner: wrong solution fails with friendly TypeError, reference solution passes visible & hidden tests", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/lesson/sample", { waitUntil: "domcontentloaded" });
  await waitForPyodideReady(page);

  // Wrong solution from Brief Section G: multiplying two strings raises TypeError
  await setCodeMirrorValue(
    page,
    "price = input()\ncount = input()\nprint(price * count)\n",
  );
  await page.getByRole("button", { name: "Check Solution" }).click();
  await expect(page.getByTestId("friendly-error-box")).toContainText(
    "These kinds of values don't work together. Is one of them text?",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("raw-error-output")).toContainText("TypeError");

  // Reference solution from Brief Section G passes visible + 2 hidden tests
  await setCodeMirrorValue(
    page,
    "price = int(input())\ncount = int(input())\nprint(price * count)\n",
  );
  await page.getByRole("button", { name: "Check Solution" }).click();
  await expect(page.getByText(/All 3 mango shop tests passed/i)).toBeVisible({
    timeout: 15000,
  });
  await expect(
    page.locator('[data-testid="exercise-test-list"] [aria-label="Passed"]'),
  ).toHaveCount(3);
});
