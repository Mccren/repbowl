// Native storage: on-device SQLite via expo-sqlite. No account, no server.
import * as SQLite from 'expo-sqlite';
import { AppData, DEFAULT_SETTINGS, Dish, FoodLog, migrateCategory, Plan, Session, Settings } from './types';

let db: SQLite.SQLiteDatabase | null = null;

function getDb() {
  if (db) return db;
  db = SQLite.openDatabaseSync('repbowl.db');
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS plans (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, name_en TEXT, exercises TEXT NOT NULL, created_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY NOT NULL, plan_id TEXT, plan_name TEXT, started_at INTEGER, finished_at INTEGER, sets TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS dishes (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, serving TEXT, kcal REAL, protein REAL, carbs REAL, fat REAL, emoji TEXT, barcode TEXT);
    CREATE TABLE IF NOT EXISTS food_logs (id TEXT PRIMARY KEY NOT NULL, date TEXT NOT NULL, meal TEXT NOT NULL, name TEXT NOT NULL, emoji TEXT, kcal REAL, protein REAL, carbs REAL, fat REAL, dish_id TEXT, created_at INTEGER);
    CREATE INDEX IF NOT EXISTS idx_food_logs_date ON food_logs(date);
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
  `);
  // v0.2: plans got a category column. Older databases need it added; ignore the error if it already exists.
  try { db.execSync('ALTER TABLE plans ADD COLUMN category TEXT'); } catch {}
  // v0.3: categories were replaced (bodyweight/strength/core/cardio -> combat/bodybuilding/powerlifting/fatloss/weightlifting).
  // strength -> powerlifting, core -> bodybuilding, bodyweight/cardio/none -> fatloss. Safe to run on every start.
  db.execSync(`UPDATE plans SET category = CASE
      WHEN category IN ('combat','bodybuilding','powerlifting','fatloss','weightlifting') THEN category
      WHEN category = 'strength' THEN 'powerlifting'
      WHEN category = 'core' THEN 'bodybuilding'
      ELSE 'fatloss' END;`);
  return db;
}

export async function loadAll(): Promise<AppData> {
  const d = getDb();
  const plans = d.getAllSync<any>('SELECT * FROM plans ORDER BY created_at').map(
    (r): Plan => ({ id: r.id, name: r.name, nameEn: r.name_en ?? undefined, exercises: (JSON.parse(r.exercises) as Plan['exercises']).map((e) => ({ ...e, category: e.category ? migrateCategory(e.category) : undefined })), category: migrateCategory(r.category), createdAt: r.created_at }),
  );
  const sessions = d.getAllSync<any>('SELECT * FROM sessions ORDER BY started_at DESC LIMIT 500').map(
    (r): Session => ({ id: r.id, planId: r.plan_id, planName: r.plan_name, startedAt: r.started_at, finishedAt: r.finished_at, sets: JSON.parse(r.sets) }),
  );
  const dishes = d.getAllSync<any>('SELECT * FROM dishes').map(
    (r): Dish => ({ id: r.id, name: r.name, serving: r.serving ?? '', kcal: r.kcal, protein: r.protein, carbs: r.carbs, fat: r.fat, emoji: r.emoji ?? '🍽️', barcode: r.barcode ?? undefined }),
  );
  const logs = d.getAllSync<any>("SELECT * FROM food_logs WHERE date >= date('now','-60 day') ORDER BY created_at").map(
    (r): FoodLog => ({ id: r.id, date: r.date, meal: r.meal, name: r.name, emoji: r.emoji ?? '🍽️', kcal: r.kcal, protein: r.protein, carbs: r.carbs, fat: r.fat, dishId: r.dish_id ?? undefined, createdAt: r.created_at }),
  );
  const settings: Settings = { ...DEFAULT_SETTINGS };
  for (const r of d.getAllSync<{ key: string; value: string }>('SELECT key, value FROM settings')) {
    (settings as any)[r.key] = JSON.parse(r.value);
  }
  return { plans, sessions, dishes, logs, settings };
}

export async function savePlan(p: Plan) {
  getDb().runSync('INSERT OR REPLACE INTO plans (id, name, name_en, exercises, created_at, category) VALUES (?, ?, ?, ?, ?, ?)', p.id, p.name, p.nameEn ?? null, JSON.stringify(p.exercises), p.createdAt, p.category ?? null);
}
export async function deletePlan(id: string) {
  getDb().runSync('DELETE FROM plans WHERE id = ?', id);
}
export async function saveSession(s: Session) {
  getDb().runSync('INSERT OR REPLACE INTO sessions (id, plan_id, plan_name, started_at, finished_at, sets) VALUES (?, ?, ?, ?, ?, ?)', s.id, s.planId, s.planName, s.startedAt, s.finishedAt, JSON.stringify(s.sets));
}
export async function saveDish(x: Dish) {
  getDb().runSync('INSERT OR REPLACE INTO dishes (id, name, serving, kcal, protein, carbs, fat, emoji, barcode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', x.id, x.name, x.serving, x.kcal, x.protein, x.carbs, x.fat, x.emoji, x.barcode ?? null);
}
export async function deleteDish(id: string) {
  getDb().runSync('DELETE FROM dishes WHERE id = ?', id);
}
export async function saveLog(l: FoodLog) {
  getDb().runSync('INSERT OR REPLACE INTO food_logs (id, date, meal, name, emoji, kcal, protein, carbs, fat, dish_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', l.id, l.date, l.meal, l.name, l.emoji, l.kcal, l.protein, l.carbs, l.fat, l.dishId ?? null, l.createdAt);
}
export async function deleteLog(id: string) {
  getDb().runSync('DELETE FROM food_logs WHERE id = ?', id);
}
export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  getDb().runSync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key as string, JSON.stringify(value ?? null));
}
export const storageLabel = 'SQLite';
