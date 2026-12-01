import { FoodLog, Session } from './types';
import { dateKey } from './util';

export function dayTotals(logs: FoodLog[], date = dateKey()) {
  const today = logs.filter((l) => l.date === date);
  return {
    today,
    kcal: today.reduce((a, l) => a + l.kcal, 0),
    protein: today.reduce((a, l) => a + l.protein, 0),
    carbs: today.reduce((a, l) => a + l.carbs, 0),
    fat: today.reduce((a, l) => a + l.fat, 0),
  };
}

/** Last 7 days ending today; true when at least one workout was finished that day. */
export function last7(sessions: Session[]) {
  const days: { key: string; dow: number; done: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dateKey(d);
    days.push({ key, dow: d.getDay(), done: sessions.some((s) => dateKey(new Date(s.finishedAt)) === key) });
  }
  return days;
}
