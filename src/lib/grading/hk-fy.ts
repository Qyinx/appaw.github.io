/**
 * Hong Kong limited-company financial year helpers.
 * FY year N = 1 Apr N … 31 Mar N+1 (UTC bounds for API filtering).
 */

export type HkFyRange = {
  fy: number;
  from: string;
  to: string;
  label: string;
};

/** Current HK FY year for a given instant (default now). */
export function getCurrentHkFyYear(now: Date = new Date()): number {
  const y = now.getUTCFullYear();
  const month = now.getUTCMonth(); // 0 = Jan
  // Jan–Mar → still previous Apr start year
  return month < 3 ? y - 1 : y;
}

export function hkFyRange(fyYear: number): HkFyRange | null {
  const y = Math.trunc(Number(fyYear));
  if (!Number.isFinite(y) || y < 2000 || y > 2100) return null;
  return {
    fy: y,
    from: `${y}-04-01T00:00:00.000Z`,
    to: `${y + 1}-03-31T23:59:59.999Z`,
    label: `FY${y} (1 Apr ${y} – 31 Mar ${y + 1})`,
  };
}

/** FY years to offer in picker (newest first). */
export function hkFyYearOptions(
  now: Date = new Date(),
  pastYears = 5,
  futureYears = 0,
): number[] {
  const current = getCurrentHkFyYear(now);
  const years: number[] = [];
  for (let y = current + futureYears; y >= current - pastYears; y -= 1) {
    years.push(y);
  }
  return years;
}

export const COST_LABEL_PRESETS = [
  'PSA fee',
  'Shipping',
  'Partner fee',
  'Other',
] as const;
