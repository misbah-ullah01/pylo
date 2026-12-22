export const DRAFT_PREFIX = "pylo:draft:";
export const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export interface StoredDraft {
  content: string;
  updatedAt: number;
  expiresAt: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function makeDraftKey(scope: string): string {
  return `${DRAFT_PREFIX}${scope}`;
}

export function saveDraft(
  scope: string,
  content: string,
  now = Date.now(),
  storage: StorageLike | null = getDefaultStorage(),
): StoredDraft | null {
  if (!storage) return null;
  const record: StoredDraft = {
    content,
    updatedAt: now,
    expiresAt: now + DRAFT_TTL_MS,
  };
  try {
    storage.setItem(makeDraftKey(scope), JSON.stringify(record));
    return record;
  } catch {
    return null;
  }
}

export function loadDraft(
  scope: string,
  now = Date.now(),
  storage: StorageLike | null = getDefaultStorage(),
): string | null {
  if (!storage) return null;
  const fullKey = makeDraftKey(scope);
  try {
    const raw = storage.getItem(fullKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    if (
      typeof parsed.content !== "string" ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= now
    ) {
      storage.removeItem(fullKey);
      return null;
    }
    return parsed.content;
  } catch {
    storage.removeItem(fullKey);
    return null;
  }
}

export function clearDraft(
  scope: string,
  storage: StorageLike | null = getDefaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.removeItem(makeDraftKey(scope));
  } catch {
    // Ignore storage errors
  }
}

export function pruneExpiredDrafts(
  now = Date.now(),
  storage: StorageLike | null = getDefaultStorage(),
): number {
  if (!storage) return 0;
  const toRemove: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (!k || !k.startsWith(DRAFT_PREFIX)) continue;
    try {
      const raw = storage.getItem(k);
      if (!raw) {
        toRemove.push(k);
        continue;
      }
      const parsed = JSON.parse(raw) as Partial<StoredDraft>;
      if (typeof parsed.expiresAt !== "number" || parsed.expiresAt <= now) {
        toRemove.push(k);
      }
    } catch {
      toRemove.push(k);
    }
  }
  for (const k of toRemove) {
    try {
      storage.removeItem(k);
    } catch {
      // Ignore
    }
  }
  return toRemove.length;
}
