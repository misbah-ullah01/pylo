import { describe, expect, it } from "vitest";
import {
  getFriendlyErrorMessage,
  parsePythonError,
} from "@/lib/playground/friendlyErrors";
import {
  DRAFT_TTL_MS,
  clearDraft,
  loadDraft,
  pruneExpiredDrafts,
  saveDraft,
  type StorageLike,
} from "@/lib/playground/draftStorage";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
  };
}

describe("friendlyErrors", () => {
  it("maps all 8 core Python errors from Brief Section H", () => {
    const expectedTypes = [
      "SyntaxError",
      "IndentationError",
      "NameError",
      "TypeError",
      "ValueError",
      "IndexError",
      "KeyError",
      "ZeroDivisionError",
    ];
    for (const type of expectedTypes) {
      const msg = getFriendlyErrorMessage(type);
      expect(msg.length).toBeGreaterThan(15);
      expect(msg).not.toContain("Something unexpected happened");
    }
    expect(getFriendlyErrorMessage("SyntaxError")).toContain("earlier line");
  });

  it("extracts user code line number and error type from tracebacks", () => {
    const tb = [
      "Traceback (most recent call last):",
      '  File "<user_code>", line 3, in <module>',
      "TypeError: can't multiply sequence by non-int of type 'str'",
    ].join("\n");

    const parsed = parsePythonError(tb);
    expect(parsed.errorType).toBe("TypeError");
    expect(parsed.lineNumber).toBe(3);
    expect(parsed.friendlyMessage).toBe(
      "These kinds of values don't work together. Is one of them text?",
    );
    expect(parsed.rawError).toContain("TypeError");
  });

  it("handles SyntaxError with explicit line number", () => {
    const parsed = parsePythonError(
      '  File "<user_code>", line 2\n    print("hi"\n         ^\nSyntaxError: \'(\' was never closed',
      "SyntaxError",
      2,
    );
    expect(parsed.errorType).toBe("SyntaxError");
    expect(parsed.lineNumber).toBe(2);
    expect(parsed.friendlyMessage).toContain("brackets, quotes and colons");
  });
});

describe("draftStorage (30-day local retention)", () => {
  it("saves, loads, and expires drafts after 30 days", () => {
    const storage = createMemoryStorage();
    const t0 = 1_700_000_000_000;

    saveDraft("lesson:w05-m02-e03", "print(60)", t0, storage);
    expect(loadDraft("lesson:w05-m02-e03", t0 + 1000, storage)).toBe("print(60)");

    // Still valid just before 30 days
    expect(
      loadDraft("lesson:w05-m02-e03", t0 + DRAFT_TTL_MS - 1, storage),
    ).toBe("print(60)");

    // Expired at exactly 30 days
    expect(loadDraft("lesson:w05-m02-e03", t0 + DRAFT_TTL_MS, storage)).toBeNull();
  });

  it("prunes expired drafts while preserving fresh ones and non-draft keys", () => {
    const storage = createMemoryStorage();
    const t0 = 1_700_000_000_000;

    storage.setItem("pylo-theme", "dark");
    saveDraft("old-sketch", "print('old')", t0, storage);
    saveDraft("new-sketch", "print('new')", t0 + 10 * 24 * 60 * 60 * 1000, storage);

    const removed = pruneExpiredDrafts(t0 + DRAFT_TTL_MS + 1000, storage);
    expect(removed).toBe(1);
    expect(loadDraft("old-sketch", t0 + DRAFT_TTL_MS + 1000, storage)).toBeNull();
    expect(loadDraft("new-sketch", t0 + DRAFT_TTL_MS + 1000, storage)).toBe("print('new')");
    expect(storage.getItem("pylo-theme")).toBe("dark");

    clearDraft("new-sketch", storage);
    expect(loadDraft("new-sketch", t0 + DRAFT_TTL_MS + 1000, storage)).toBeNull();
  });
});
