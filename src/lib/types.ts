export type Lang = 'zh' | 'en';
export type LangPref = Lang | 'system';
export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export const MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'snack'];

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
}

export interface Plan {
  id: string;
  name: string;
  nameEn?: string;
  exercises: Exercise[];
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

export type HomeModuleKey = 'plan' | 'kcal' | 'week' | 'water';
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
  ],
  reminders: {
    workout: { on: false, hour: 18, minute: 30 },
    meal: { on: false, hour: 12, minute: 0 },
    water: { on: false, hour: 15, minute: 0 },
  },
  aiEnabled: false,
  water: {},
  active: null,
};

export interface AppData {
  plans: Plan[];
  sessions: Session[];
  dishes: Dish[];
  logs: FoodLog[];
  settings: Settings;
}
