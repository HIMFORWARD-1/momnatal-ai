// Core antenatal rules for MomNatal AI. Pure functions, dates as "YYYY-MM-DD" strings.
export const CONTACT_WEEKS = [12, 20, 26, 30, 34, 36, 38, 40] as const;
const DAY = 86400000;
const at = (iso: string) => Date.parse(iso + "T12:00:00Z");

export function addDays(iso: string, n: number): string {
  const d = new Date(at(iso));
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Expected date of delivery: LMP + 280 days (40 weeks). */
export function edd(lmp: string): string {
  return addDays(lmp, 280);
}

export function gestation(lmp: string, today: string) {
  const days = Math.floor((at(today) - at(lmp)) / DAY);
  return { weeks: Math.floor(days / 7), days: days % 7 };
}

/** The 8 WHO contact dates. */
export function contactDates(lmp: string): string[] {
  return CONTACT_WEEKS.map((w) => addDays(lmp, w * 7));
}

/** Indexes of contacts that are overdue by more than graceDays and not done. */
export function missedContacts(lmp: string, doneIdx: number[], today: string, graceDays = 7): number[] {
  return contactDates(lmp)
    .map((d, i) => ({ i, late: addDays(d, graceDays) < today }))
    .filter((c) => c.late && !doneIdx.includes(c.i))
    .map((c) => c.i);
}

export type Visit = { bp: string; hb: number; signs: string[] };
export type Level = "RED" | "AMBER" | "GREEN";

export function parseBp(bp: string): [number, number] {
  const [s, d] = bp.split("/").map(Number);
  return [s, d];
}

export function assessRisk(m: { age: number; previousCS: boolean; lastVisit?: Visit }) {
  const factors: string[] = [];
  let red = false;
  if (m.age < 18) factors.push("Age under 18");
  if (m.age > 35) factors.push("Age over 35");
  if (m.previousCS) factors.push("Previous C-section");
  const v = m.lastVisit;
  if (v) {
    const [s, d] = parseBp(v.bp);
    if (s >= 140 || d >= 90) { factors.push(`BP ${v.bp} (140/90 or more)`); red = true; }
    if (v.hb < 10) { factors.push(`Hb ${v.hb} g/dL (below 10)`); red = true; }
    for (const sign of v.signs) { factors.push(sign); red = true; }
  }
  const level: Level = red ? "RED" : factors.length ? "AMBER" : "GREEN";
  return { level, factors };
}
