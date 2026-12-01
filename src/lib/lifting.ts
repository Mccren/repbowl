import { Exercise, LiftKey, PR } from './types';

export const bestKg = (list: PR[] | undefined) => (list && list.length ? Math.max(...list.map((p) => p.kg)) : 0);

export function totals(prs: Record<LiftKey, PR[]>) {
  const snatch = bestKg(prs?.snatch);
  const cj = bestKg(prs?.cj);
  return { snatch, cj, total: snatch > 0 && cj > 0 ? snatch + cj : 0 };
}

export function refMax(e: Exercise, prs: Record<LiftKey, PR[]>): number {
  if (!e.pct || !e.pctOf) return 0;
  return e.pctOf === 'own' ? e.max1rm ?? 0 : bestKg(prs?.[e.pctOf]);
}

/** Working weight in kg: %1RM x reference max (rounded to 1 kg), else the fixed weight. */
export function weightFor(e: Exercise, prs: Record<LiftKey, PR[]>): number {
  if (e.pct && e.pctOf) {
    const m = refMax(e, prs);
    return m > 0 ? Math.round((m * e.pct) / 100) : 0;
  }
  return e.weight;
}

/** True when the exercise is %-based but there is no max to calculate from yet. */
export const needsMax = (e: Exercise, prs: Record<LiftKey, PR[]>) => !!(e.pct && e.pctOf && refMax(e, prs) <= 0);
