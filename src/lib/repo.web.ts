// Web preview storage: localStorage (the phone app uses SQLite, see repo.ts).
import { AppData, DEFAULT_SETTINGS, Dish, FoodLog, migrateCategory, Plan, Session, Settings } from './types';

const K = 'repbowl:v1:';
const ls = () => (typeof localStorage !== 'undefined' ? localStorage : null);
function read<T>(k: string, fb: T): T {
  try {
    const v = ls()?.getItem(K + k);
    return v ? (JSON.parse(v) as T) : fb;
  } catch {
    return fb;
  }
}
const write = (k: string, v: unknown) => ls()?.setItem(K + k, JSON.stringify(v));

function upsert<T extends { id: string }>(table: string, row: T) {
  const rows = read<T[]>(table, []);
  const i = rows.findIndex((r) => r.id === row.id);
  if (i >= 0) rows[i] = row;
  else rows.push(row);
  write(table, rows);
}
function remove(table: string, id: string) {
  write(table, read<{ id: string }[]>(table, []).filter((r) => r.id !== id));
}

export async function loadAll(): Promise<AppData> {
  return {
    plans: read<Plan[]>('plans', [])
      .map((p) => ({ ...p, category: migrateCategory(p.category), exercises: p.exercises.map((e) => ({ ...e, category: e.category ? migrateCategory(e.category) : undefined })) }))
      .sort((a, b) => a.createdAt - b.createdAt),
    sessions: read<Session[]>('sessions', []).sort((a, b) => b.startedAt - a.startedAt),
    dishes: read<Dish[]>('dishes', []),
    logs: read<FoodLog[]>('food_logs', []),
    settings: { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>('settings', {}) },
  };
}
export async function savePlan(p: Plan) { upsert('plans', p); }
export async function deletePlan(id: string) { remove('plans', id); }
export async function saveSession(s: Session) { upsert('sessions', s); }
export async function saveDish(x: Dish) { upsert('dishes', x); }
export async function deleteDish(id: string) { remove('dishes', id); }
export async function saveLog(l: FoodLog) { upsert('food_logs', l); }
export async function deleteLog(id: string) { remove('food_logs', id); }
export async function setSetting<Key extends keyof Settings>(key: Key, value: Settings[Key]) {
  const s = read<Partial<Settings>>('settings', {});
  (s as any)[key] = value;
  write('settings', s);
}
export const storageLabel = 'localStorage (web preview)';
