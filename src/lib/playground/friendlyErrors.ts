import type { ParsedPythonError } from "./types";

const FRIENDLY_ERROR_MAP: Record<string, string> = {
  SyntaxError:
    "Python can't read this line yet. Check brackets, quotes and colons. (The real mistake can sometimes be on an earlier line!)",
  IndentationError: "Check the spaces at the start of this line.",
  TabError: "Check the spaces at the start of this line. Use spaces instead of mixing tabs and spaces.",
  NameError:
    "Python doesn't know this name. Is it spelled the same, and created first?",
  TypeError:
    "These kinds of values don't work together. Is one of them text?",
  ValueError: "The value isn't in the form Python expected.",
  IndexError: "That position is past the end. Counting starts at 0.",
  KeyError: "That key isn't in the dictionary.",
  ZeroDivisionError: "You can't divide by zero.",
  RecursionError:
    "Your function kept calling itself too many times! Check that it has a way to stop.",
  MemoryError:
    "That used too much memory at once. Try working with a smaller list or number.",
  KeyboardInterrupt:
    "Stopped! If your code had a loop that never ended, check how it knows when to stop.",
  TimeoutError:
    "This took longer than 5 seconds and was stopped. Check for a loop that runs forever!",
};

export function getFriendlyErrorMessage(errorType: string): string {
  return (
    FRIENDLY_ERROR_MAP[errorType] ??
    "Something unexpected happened while running your Python code. Read the message below for a clue."
  );
}

/**
 * Extracts error type and 1-indexed user code line number from a Python traceback.
 * Never modifies the user's code; preserves the raw error below the friendly text.
 */
export function parsePythonError(
  rawTraceback: string,
  explicitType?: string,
  explicitLine?: number | null,
): ParsedPythonError {
  const cleaned = rawTraceback.trim();
  const lines = cleaned.split(/\r?\n/);

  // Extract error type from the final traceback line (e.g. "TypeError: ...")
  let errorType = explicitType ?? "";
  if (!errorType) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const match = lines[i].match(/^([A-Za-z_][A-Za-z0-9_]*(?:Error|Exception|Interrupt))\b/);
      if (match) {
        errorType = match[1];
        break;
      }
    }
  }
  if (!errorType) {
    errorType = "PythonError";
  }

  // Extract line number belonging to user code (<exec> or <user_code>)
  let lineNumber: number | null =
    typeof explicitLine === "number" && explicitLine > 0 ? explicitLine : null;

  if (lineNumber === null) {
    // Search from bottom up so we grab the innermost frame in user code
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = lines[i].match(/File "(?:<exec>|<user_code>|main\.py)", line (\d+)/);
      if (m) {
        const parsed = Number.parseInt(m[1], 10);
        if (Number.isFinite(parsed) && parsed > 0) {
          lineNumber = parsed;
          break;
        }
      }
    }
  }

  // Extract concise final error line(s) for raw display
  const lastNonEmpty = lines.filter((l) => l.trim().length > 0).slice(-3).join("\n");

  return {
    errorType,
    lineNumber,
    friendlyMessage: getFriendlyErrorMessage(errorType),
    rawError: lastNonEmpty || cleaned || errorType,
  };
}
