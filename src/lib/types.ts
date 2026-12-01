export type Lang = 'zh' | 'en';
export type LangPref = Lang | 'system';
export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export type Category = 'bodyweight' | 'strength' | 'core' | 'cardio' | 'weightlifting';
export const CATEGORIES: Category[] = ['bodyweight', 'strength', 'core', 'cardio', 'weightlifting'];
export const CATEGORY_ICON: Record<Category, string> = { bodyweight: '🤸', strength: '🏋️', core: '🧘', cardio: '🏃', weightlifting: '🥇' };
/** Reference for %1RM sets: the snatch PR, the clean & jerk PR, or a 1RM typed on the exercise itself. */
export type PctRef = 'snatch' | 'cj' | 'own';
export type LiftKey = 'snatch' | 'cj';
export interface PR { id: string; kg: number; at: number }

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

export type HomeModuleKey = 'plan' | 'kcal' | 'week' | 'water' | 'pr';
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
  prs: Record<LiftKey, PR[]>; // Olympic weightlifting PR history (best = max kg)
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
  ],
  reminders: {
    workout: { on: false, hour: 18, minute: 30 },
    meal: { on: false, hour: 12, minute: 0 },
    water: { on: false, hour: 15, minute: 0 },
  },
  aiEnabled: false,
  water: {},
  prs: { snatch: [], cj: [] },
  active: null,
};

export interface AppData {
  plans: Plan[];
  sessions: Session[];
  dishes: Dish[];
  logs: FoodLog[];
  settings: Settings;
}
