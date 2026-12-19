const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
export function normalizeRect(a, b, { w, h }) {
  const x0 = clamp(Math.min(a.x, b.x), 0, w), x1 = clamp(Math.max(a.x, b.x), 0, w);
  const y0 = clamp(Math.min(a.y, b.y), 0, h), y1 = clamp(Math.max(a.y, b.y), 0, h);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
export function fitSize({ w, h }, maxBytes) {
  if (w * h * 4 <= maxBytes) return { w, h };
  const s = Math.sqrt(maxBytes / (w * h * 4));
  return { w: Math.floor(w * s), h: Math.floor(h * s) };
}
