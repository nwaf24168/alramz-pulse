export const fmt = {
  num: (n: number | null | undefined, digits = 0) =>
    n == null || Number.isNaN(n) ? "—" : Number(n).toLocaleString("ar-SA", { maximumFractionDigits: digits }),
  pct: (n: number | null | undefined, digits = 1) =>
    n == null || Number.isNaN(n) ? "—" : `${Number(n).toFixed(digits)}%`,
  sec: (n: number | null | undefined) => (n == null ? "—" : `${Number(n).toFixed(1)}s`),
  date: (d: string | Date | null | undefined) =>
    d ? new Date(d).toLocaleDateString("ar-SA") : "—",
};

/** NPS = %promoters (9-10) - %detractors (0-6) */
export function calcNPS(scores: (number | null | undefined)[]): number | null {
  const vals = scores.filter((s): s is number => s != null && !Number.isNaN(s));
  if (!vals.length) return null;
  const promoters = vals.filter((s) => s >= 9).length;
  const detractors = vals.filter((s) => s <= 6).length;
  return ((promoters - detractors) / vals.length) * 100;
}

/** CSAT % = average rating (1-5 scale) -> percentage */
export function calcCSAT(scores: (number | null | undefined)[], scale = 5): number | null {
  const vals = scores.filter((s): s is number => s != null && !Number.isNaN(s));
  if (!vals.length) return null;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return (avg / scale) * 100;
}

export function avg(nums: (number | null | undefined)[]): number | null {
  const vals = nums.filter((s): s is number => s != null && !Number.isNaN(s));
  if (!vals.length) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}
