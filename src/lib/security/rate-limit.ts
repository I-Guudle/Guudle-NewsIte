const buckets = new Map<string, { count: number; reset: number }>();

export function hitLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  current.count += 1;
  buckets.delete(key);
  buckets.set(key, current);
  return current.count > limit;
}

export function resetLimits() {
  buckets.clear();
}
