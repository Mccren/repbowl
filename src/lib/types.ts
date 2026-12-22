export type Lang = 'zh' | 'en';
export type LangPref = Lang | 'system';
export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export type Category = 'combat' | 'bodybuilding' | 'powerlifting' | 'fatloss' | 'weightlifting';
export const CATEGORIES: Category[] = ['combat', 'bodybuilding', 'powerlifting', 'fatloss', 'weightlifting'];
export const CATEGORY_ICON: Record<Category, string> = { combat: '🥊', bodybuilding: '💪', powerlifting: '🏋️', fatloss: '🔥', weightlifting: '🥇' };

/** Maps categories from v0.1/v0.2 builds (and missing ones) onto the five current categories. */
export function migrateCategory(c?: string | null): Category {
  if ((CATEGORIES as string[]).includes(c ?? '')) return c as Category;
  switch (c) {
    case 'strength': return 'powerlifting';
    case 'core': return 'bodybuilding';
    case 'cardio':
    case 'bodyweight':
    default: return 'fatloss';
  }
}

/** Lifts that have a PR history. snatch + cj = weightlifting total; squat + bench + deadlift = powerlifting total. */
export type LiftKey = 'snatch' | 'cj' | 'squat' | 'bench' | 'deadlift';
export const LIFTS: LiftKey[] = ['snatch', 'cj', 'squat', 'bench', 'deadlift'];
export const WL_LIFTS: LiftKey[] = ['snatch', 'cj'];
export const PL_LIFTS: LiftKey[] = ['squat', 'bench', 'deadlift'];
/** Reference for %1RM sets: a PR lift, or a 1RM typed on the exercise itself. */
export type PctRef = LiftKey | 'own';
/** kg x reps. reps = 1 is a true single; more reps are turned into an estimated 1RM (e1RM). */
export interface PR { id: string; kg: number; reps?: number; at: number }

export interface TimerCfg { rounds: number; workSec: number; restSec: number }
export type TimerMode = 'rounds' | 'interval';

export interface Exercise {
  id: string;
  name: string; // Chinese / user name
  nameEn?: string;
  icon: string;
  sets: number;
  reps: number; // reps, or seconds when unit === 'sec'
  weight: number; // kg, 0 = bodyweight
  restSec: number;
  unit: 'reps' | 'sec';
  videoId?: string; // YouTube video id (never downloaded)
  category?: Category;
  pct?: number; // %1RM; when set (with pctOf) the working weight is computed
  pctOf?: PctRef;
  max1rm?: number; // only used when pctOf === 'own'
}

export interface Plan {
  id: string;
  name: string;
  nameEn?: string;
  exercises: Exercise[];
  category?: Category;
  createdAt: number;
}

export interface SetLog {
  exerciseId: string;
  exerciseName: string;
  setIndex: number;
  reps: number;
  weight: number;
  doneAt: number;
}

export interface Session {
  id: string;
  planId: string;
  planName: string;
  startedAt: number;
  finishedAt: number;
  sets: SetLog[];
}

export interface Dish {
  id: string;
  name: string;
  serving: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  emoji: string;
  barcode?: string;
}

export interface FoodLog {
  id: string;
  date: string; // YYYY-MM-DD local
  meal: Meal;
  name: string;
  emoji: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  dishId?: string;
  createdAt: number;
}

export type HomeModuleKey = 'plan' | 'kcal' | 'week' | 'water' | 'pr' | 'plpr';
export interface HomeModule { key: HomeModuleKey; on: boolean }

export type ReminderKey = 'workout' | 'meal' | 'water';
export interface Reminder { on: boolean; hour: number; minute: number }

export interface ActiveWorkout {
  planId: string;
  startedAt: number;
  exIndex: number;
  done: Record<string, { reps: number; weight: number; doneAt: number }>; // key `${exId}:${setIdx}`
  restEndsAt?: number;
  restTotal?: number;
}

export interface Settings {
  lang: LangPref;
  kcalGoal: number;
  waterGoal: number;
  homeModules: HomeModule[];
  reminders: Record<ReminderKey, Reminder>;
  aiEnabled: boolean;
  aiConsentAt?: number;
  todayPlanId?: string;
  water: Record<string, number>; // date -> cups
  prs: Record<LiftKey, PR[]>; // PR history (best = highest e1RM)
  timers: Record<TimerMode, TimerCfg>;
  seedVersion?: number;
  /** Festive colours + home banner/challenges. On by default. */
  holidayTheme?: boolean;
  /** 'auto' follows the calendar; a holiday id forces that theme for preview. */
  holidayPreview?: string;
  /** Timer sound cues (bells / beeps). On by default. */
  timerSound?: boolean;
  active?: ActiveWorkout | null;
  seeded?: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  lang: 'system',
  kcalGoal: 2000,
  waterGoal: 8,
  homeModules: [
    { key: 'plan', on: true },
    { key: 'kcal', on: true },
    { key: 'week', on: true },
    { key: 'water', on: true },
    { key: 'pr', on: false },
    { key: 'plpr', on: false },
  ],
  reminders: {
    workout: { on: false, hour: 18, minute: 30 },
    meal: { on: false, hour: 12, minute: 0 },
    water: { on: false, hour: 15, minute: 0 },
  },
  aiEnabled: false,
  water: {},
  prs: { snatch: [], cj: [], squat: [], bench: [], deadlift: [] },
  timers: {
    rounds: { rounds: 5, workSec: 180, restSec: 60 },
    interval: { rounds: 8, workSec: 40, restSec: 20 },
  },
  holidayTheme: true,
  holidayPreview: 'auto',
  timerSound: true,
  active: null,
};

export interface AppData {
  plans: Plan[];
  sessions: Session[];
  dishes: Dish[];
  logs: FoodLog[];
  settings: Settings;
}
