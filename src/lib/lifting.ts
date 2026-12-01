import { Exercise, LiftKey, PR } from './types';

type Prs = Record<LiftKey, PR[]>;

/** Epley estimate: 1 rep = the weight itself; otherwise kg x (1 + reps / 30). Rounded to 0.5 kg. */
export function e1rm(kg: number, reps = 1): number {
  const r = Math.max(1, Math.round(reps || 1));
  return r === 1 ? kg : Math.round(kg * (1 + r / 30) * 2) / 2;
}
export const prE1rm = (p: PR) => e1rm(p.kg, p.reps);

export const bestKg = (list: PR[] | undefined) => (list && list.length ? Math.max(...list.map(prE1rm)) : 0);
/** Best true single (reps = 1) on record. */
export const bestSingle = (list: PR[] | undefined) => {
  const s = (list ?? []).filter((p) => (p.reps ?? 1) === 1);
  return s.length ? Math.max(...s.map((p) => p.kg)) : 0;
};

export function totals(prs: Prs) {
  const g = (k: LiftKey) => bestKg(prs?.[k]);
  const snatch = g('snatch'), cj = g('cj'), squat = g('squat'), bench = g('bench'), deadlift = g('deadlift');
  const sq1 = bestSingle(prs?.squat), bp1 = bestSingle(prs?.bench), dl1 = bestSingle(prs?.deadlift);
  return {
    snatch, cj, squat, bench, deadlift,
    total: snatch > 0 && cj > 0 ? snatch + cj : 0, // weightlifting total
    plTotal: squat > 0 && bench > 0 && deadlift > 0 ? squat + bench + deadlift : 0, // e1RM total
    plActual: sq1 > 0 && bp1 > 0 && dl1 > 0 ? sq1 + bp1 + dl1 : 0, // true singles only
  };
}

export function refMax(e: Exercise, prs: Prs): number {
  if (!e.pct || !e.pctOf) return 0;
  return e.pctOf === 'own' ? e.max1rm ?? 0 : bestKg(prs?.[e.pctOf]);
}

/** Working weight in kg: %1RM x reference max (rounded to 1 kg), else the fixed weight. */
export function weightFor(e: Exercise, prs: Prs): number {
  if (e.pct && e.pctOf) {
    const m = refMax(e, prs);
    return m > 0 ? Math.round((m * e.pct) / 100) : 0;
  }
  return e.weight;
}

/** True when the exercise is %-based but there is no max to calculate from yet. */
export const needsMax = (e: Exercise, prs: Prs) => !!(e.pct && e.pctOf && refMax(e, prs) <= 0);
