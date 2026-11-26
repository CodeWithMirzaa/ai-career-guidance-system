/** Identical feature order is mandatory. Nonnegative finite features only. */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) throw new Error("Vector dimensions must match");
  if ([...a, ...b].some((x) => !Number.isFinite(x) || x < 0))
    throw new Error("Invalid vector feature");
  const dot = a.reduce((s, x, i) => s + x * b[i], 0);
  const magnitude =
    Math.sqrt(a.reduce((s, x) => s + x * x, 0)) *
    Math.sqrt(b.reduce((s, x) => s + x * x, 0));
  return magnitude === 0 ? 0 : Math.min(1, Math.max(0, dot / magnitude));
}
