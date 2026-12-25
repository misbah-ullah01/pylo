import { expect, test, type Page } from "@playwright/test";
import { LESSONS_BY_ID, LESSON_SEQUENCE } from "../../src/data/curriculum";
import type { LessonData } from "../../src/data/curriculumTypes";
import { LECTURES } from "../../src/data/lectures";
import { solutionsFor } from "../unit/modelSolutions";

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

  await page.getByRole("button", { name: "Python", exact: true }).click();

  // 2. Starter turtle square draws 4 lines and prints output
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("console-stdout")).toContainText(
    "Square ready!",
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

test("Studio Blocks: blocks open first, show their Python, run, and carry over to Python and back", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/studio", { waitUntil: "domcontentloaded" });
  await waitForPyodideReady(page);

  await expect(page.getByTestId("blockly-workspace")).toBeVisible();

  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.getByTestId("console-stdout")).toContainText(
    "Square ready!",
    { timeout: 15000 },
  );
  await expect(page.getByTestId("turtle-line")).toHaveCount(4);

  await expect(page.getByTestId("blockly-live-python")).toContainText("turtle.forward(70)");

  // An example opens as blocks, and the same program follows into Python and back.
  await page.getByLabel("Open an example").selectOption("Guess the number");
  await expect(page.getByTestId("blockly-live-python")).toContainText("if guess == 7:");
  const switchTo = (name: string) => page.getByRole("button", { name, exact: true }).click();
  await switchTo("Python");
  const editor = page.locator('[data-testid="codemirror-editor"] .cm-content');
  await expect(editor).toContainText("if guess == 7:");
  await setCodeMirrorValue(page, 'print("typed by me")\n');
  await switchTo("Blocks");
  await expect(page.getByTestId("blockly-live-python")).toHaveText('print("typed by me")');

  // Code with a mistake stays in Python, with a reason.
  await switchTo("Python");
  await setCodeMirrorValue(page, 'print("oops)\n');
  await switchTo("Blocks");
  await expect(page.getByText(/can't be shown as blocks/)).toBeVisible();
  await expect(editor).toContainText('print("oops)');
});

async function answerCorrectly(page: Page, questions: LessonData["investigateQuestions"]) {
  for (const q of questions) {
    const label = q.options[q.correctIndex].label;
    const prompt = q.prompt.replace(/^(Review( \([^)]*\))?|Warm-up Check):\s*/, "");
    await page
      .getByRole("group", { name: prompt })
      .getByRole("button")
      .filter({ has: page.getByText(label, { exact: true }) })
      .click();
  }
}

async function solve(page: Page, editor: string, code: string) {
  const box = page.getByRole("textbox", { name: editor });
  await box.click();
  await page.keyboard.press("Control+A");
  await page.keyboard.insertText(code);
}

test("Course: a visitor learns, predicts and investigates lesson 1, which opens lesson 2", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const lesson = LESSONS_BY_ID["w01-l01"];
  await page.goto("/map", { waitUntil: "networkidle" });
  await expect(page.getByTestId("map-stars-count")).toContainText("0 Stars");
  const list = page.getByTestId("world-lesson-list");
  await expect(list.getByRole("link")).toHaveCount(1);
  await list.getByRole("link").click();
  await expect(page).toHaveURL(/\/lesson\/w01-l01/);

  // Learn: open every part of the lecture.
  await expect(page.getByRole("heading", { name: LECTURES[lesson.id].question })).toBeVisible();
  for (const scene of LECTURES[lesson.id].scenes) {
    if (scene.check) {
      await answerCorrectly(page, [
        {
          prompt: scene.check.q,
          options: scene.check.options.map(([label, explanation]) => ({ label, explanation })),
          correctIndex: scene.check.answer,
        },
      ]);
    }
    if (scene.title === "Build your first program with blocks") {
      await expect(page.getByTestId("blockly-workspace")).toBeVisible({ timeout: 20_000 });
      await page.getByRole("button", { name: "Run", exact: true }).click({ timeout: 60_000 });
      await expect(page.locator("pre").filter({ hasText: /^Salam!\s+I am Pip\s*$/ })).toBeVisible({ timeout: 20_000 });
    }
    await page.getByRole("button", { name: "Carry on" }).click();
  }
  await expect(page.getByRole("heading", { name: "What to remember" })).toBeVisible();

  const steps = page.getByRole("navigation", { name: "Lesson contents" });
  await steps.getByRole("button", { name: "Predict" }).click();
  await answerCorrectly(page, [lesson.predict]);
  await page.getByRole("region", { name: "Predict" }).getByRole("button", { name: "Run", exact: true }).click({ timeout: 60_000 });

  await steps.getByRole("button", { name: "Investigate" }).click({ timeout: 30_000 });
  await answerCorrectly(page, [...lesson.investigateQuestions, ...lesson.reviewQuestions]);
  await expect(page.getByRole("link", { name: /Next lesson/ })).toBeVisible();

  await page.goto("/map", { waitUntil: "networkidle" });
  await expect(page.getByTestId("map-stars-count")).toContainText("1 Star");
  await expect(list.getByRole("link")).toHaveCount(2);
});

for (const id of ["w07-l02", "w09-l03"]) {
  test(`Course: ${id} can be finished for three stars with real Python`, async ({ page }) => {
    test.setTimeout(120_000);
    const lesson = LESSONS_BY_ID[id];
    const [first, second, make] = solutionsFor(lesson);
    const before = LESSON_SEQUENCE.slice(0, LESSON_SEQUENCE.indexOf(id));
    await page.addInitScript((done) => {
      if (!localStorage.getItem("pylo:visitor-progress:v2")) {
        localStorage.setItem("pylo:visitor-progress:v2", JSON.stringify({ completed: done }));
      }
    }, Object.fromEntries(before.map((b) => [b, 3])));
    await page.goto(`/lesson/${id}`, { waitUntil: "networkidle" });

    const steps = page.getByRole("navigation", { name: "Lesson contents" });
    await steps.getByRole("button", { name: "Predict" }).click();
    await answerCorrectly(page, [lesson.predict]);
    await page.getByRole("button", { name: "Run", exact: true }).click({ timeout: 60_000 });
    await steps.getByRole("button", { name: "Investigate" }).click({ timeout: 30_000 });
    await answerCorrectly(page, [...lesson.investigateQuestions, ...lesson.reviewQuestions]);

    await steps.getByRole("button", { name: "Modify" }).click();
    const check = page.getByRole("button", { name: "Check my answer" });
    // The second change appears once the first one is right.
    await expect(check).toHaveCount(1);
    await solve(page, "First change", first);
    await check.nth(0).click();
    await expect(page.getByText("Done", { exact: true })).toHaveCount(1, { timeout: 20_000 });
    await solve(page, "Second change", second);
    await check.nth(1).click();

    await steps.getByRole("button", { name: "Make" }).click({ timeout: 20_000 });
    await solve(page, "Your program", make);
    await expect(page.getByLabel(lesson.makeTask.explainPrompt)).toHaveCount(0);
    await check.click();
    await page.getByLabel(lesson.makeTask.explainPrompt).fill("The loop repeats the same steps for me.");
    await expect(page.getByText("That is all three stars.")).toBeVisible({ timeout: 20_000 });
  });
}
