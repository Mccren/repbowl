import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as repo from './repo';
import { syncReminders } from './reminders';
import { resolveLang, t as translate, Key } from './i18n';
import { seedDishes, seedPlans, seedPlansFor } from './seed';
import { ActiveWorkout, AppData, CATEGORIES, DEFAULT_SETTINGS, Dish, FoodLog, Lang, Plan, Session, Settings } from './types';
import { dateKey, uid } from './util';

interface Store extends AppData {
  ready: boolean;
  lang: Lang;
  t: (k: Key | string, v?: Record<string, string | number>) => string;
  planName: (p?: Plan | null) => string;
  exName: (e: { name: string; nameEn?: string }) => string;
  upsertPlan: (p: Plan) => void;
  removePlan: (id: string) => void;
  upsertDish: (d: Dish) => void;
  removeDish: (id: string) => void;
  addLog: (l: Omit<FoodLog, 'id' | 'createdAt' | 'date'> & { date?: string }) => void;
  removeLog: (id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  startWorkout: (planId: string) => void;
  updateActive: (fn: (a: ActiveWorkout) => ActiveWorkout) => void;
  finishWorkout: (save: boolean) => Session | null;
  logSession: (s: Session) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>({ plans: [], sessions: [], dishes: [], logs: [], settings: DEFAULT_SETTINGS });
  const [ready, setReady] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    (async () => {
      const d = await repo.loadAll();
      if (!d.settings.seeded) {
        // First launch: give the user something to start from (all editable / deletable).
        const plans = seedPlans();
        const dishes = seedDishes();
        for (const p of plans) await repo.savePlan(p);
        for (const x of dishes) await repo.saveDish(x);
        d.plans = plans;
        d.dishes = dishes;
        d.settings = { ...d.settings, seeded: true, todayPlanId: plans[0].id };
        await repo.setSetting('seeded', true);
        await repo.setSetting('seedVersion', 3);
        d.settings.seedVersion = 3;
        await repo.setSetting('todayPlanId', plans[0].id);
      } else if ((d.settings.seedVersion ?? 0) < 3) {
        // v0.3 upgrade: give every category that has no plans yet its sample plans (existing plans are kept).
        for (const c of CATEGORIES) {
          if (d.plans.some((p) => p.category === c)) continue;
          for (const p of seedPlansFor(c)) { await repo.savePlan(p); d.plans.push(p); }
        }
        await repo.setSetting('seedVersion', 3);
        d.settings.seedVersion = 3;
      }
      // Settings saved by an older build may miss newer modules / fields: fill them in.
      const have = new Set(d.settings.homeModules.map((m) => m.key));
      d.settings = {
        ...d.settings,
        homeModules: [...d.settings.homeModules, ...DEFAULT_SETTINGS.homeModules.filter((m) => !have.has(m.key))],
        prs: { ...DEFAULT_SETTINGS.prs, ...d.settings.prs },
        timers: { ...DEFAULT_SETTINGS.timers, ...d.settings.timers },
        holidayTheme: d.settings.holidayTheme !== false,
        holidayPreview: d.settings.holidayPreview ?? 'auto',
        timerSound: d.settings.timerSound !== false,
      };
      setData(d);
      setReady(true);
    })();
  }, []);

  const lang = resolveLang(data.settings.lang);

  const setSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
    for (const [k, v] of Object.entries(patch)) repo.setSetting(k as keyof Settings, v as never);
    if ('reminders' in patch || 'lang' in patch) {
      const s = { ...dataRef.current.settings, ...patch };
      syncReminders(s.reminders, resolveLang(s.lang)).catch(() => {});
    }
  }, []);

  const store = useMemo<Store>(() => {
    const t = (k: Key | string, v?: Record<string, string | number>) => translate(lang, k, v);
    return {
      ...data,
      ready,
      lang,
      t,
      planName: (p) => (p ? (lang === 'en' && p.nameEn ? p.nameEn : p.name) : ''),
      exName: (e) => (lang === 'en' && e.nameEn ? e.nameEn : e.name),
      upsertPlan: (p) => {
        setData((d) => {
          const i = d.plans.findIndex((x) => x.id === p.id);
          const plans = i >= 0 ? d.plans.map((x) => (x.id === p.id ? p : x)) : [...d.plans, p];
          return { ...d, plans };
        });
        repo.savePlan(p);
      },
      removePlan: (id) => {
        setData((d) => ({ ...d, plans: d.plans.filter((p) => p.id !== id) }));
        repo.deletePlan(id);
      },
      upsertDish: (x) => {
        setData((d) => {
          const i = d.dishes.findIndex((y) => y.id === x.id);
          return { ...d, dishes: i >= 0 ? d.dishes.map((y) => (y.id === x.id ? x : y)) : [...d.dishes, x] };
        });
        repo.saveDish(x);
      },
      removeDish: (id) => {
        setData((d) => ({ ...d, dishes: d.dishes.filter((x) => x.id !== id) }));
        repo.deleteDish(id);
      },
      addLog: (l) => {
        const row: FoodLog = { ...l, date: l.date ?? dateKey(), id: uid(), createdAt: Date.now() };
        setData((d) => ({ ...d, logs: [...d.logs, row] }));
        repo.saveLog(row);
      },
      removeLog: (id) => {
        setData((d) => ({ ...d, logs: d.logs.filter((x) => x.id !== id) }));
        repo.deleteLog(id);
      },
      setSettings,
      startWorkout: (planId) => {
        setSettings({ active: { planId, startedAt: Date.now(), exIndex: 0, done: {} } });
      },
      updateActive: (fn) => {
        const a = dataRef.current.settings.active;
        if (a) setSettings({ active: fn(a) });
      },
      logSession: (x) => {
        setData((d) => ({ ...d, sessions: [x, ...d.sessions] }));
        repo.saveSession(x);
      },
      finishWorkout: (save) => {
        const a = dataRef.current.settings.active;
        setSettings({ active: null });
        if (!a || !save) return null;
        const plan = dataRef.current.plans.find((p) => p.id === a.planId);
        const sets = Object.entries(a.done).map(([key, v]) => {
          const [exerciseId, idx] = key.split(':');
          const ex = plan?.exercises.find((e) => e.id === exerciseId);
          return { exerciseId, exerciseName: ex?.name ?? '', setIndex: Number(idx), ...v };
        });
        const s: Session = { id: uid(), planId: a.planId, planName: plan?.name ?? '', startedAt: a.startedAt, finishedAt: Date.now(), sets };
        setData((d) => ({ ...d, sessions: [s, ...d.sessions] }));
        repo.saveSession(s);
        return s;
      },
    };
  }, [data, ready, lang, setSettings]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
export const storageLabel = repo.storageLabel;
