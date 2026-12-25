/**
 * Stable shuffle: the same key always gives the same order, on the server and
 * in the browser. Answers in the lesson data are mostly written with the right
 * one first, so showing them unshuffled would give the game away.
 */
export function shuffledIndexes(length: number, key: string): number[] {
  let seed = 2166136261;
  for (let i = 0; i < key.length; i++) {
    seed = Math.imul(seed ^ key.charCodeAt(i), 16777619) >>> 0;
  }
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
