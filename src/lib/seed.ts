import { Category, Dish, Exercise, Plan } from './types';
import { uid } from './util';

export interface LibraryExercise extends Omit<Exercise, 'id'> {}

// Default videos are public YouTube tutorials (official embed only, never downloaded).
// Users can replace any of them with their own link. Each video was checked with YouTube oEmbed.
const ex = (category: Category, name: string, nameEn: string, icon: string, sets: number, reps: number, weight: number, restSec: number, videoId?: string, unit: 'reps' | 'sec' = 'reps', extra: Partial<Exercise> = {}): LibraryExercise =>
  ({ category, name, nameEn, icon, sets, reps, weight, restSec, unit, videoId, ...extra });
const pct = (pctOf: 'snatch' | 'cj' | 'own', p: number): Partial<Exercise> => ({ pctOf, pct: p });

export const EXERCISE_LIBRARY: LibraryExercise[] = [
  // 徒手 Bodyweight
  ex('bodyweight', '自重深蹲', 'Bodyweight squat', '🦵', 3, 12, 0, 60, 'PlDqgNcJJ2U'),
  ex('bodyweight', '俯卧撑', 'Push-up', '💪', 3, 10, 0, 60, 'WDIpL0pjun0'),
  ex('bodyweight', '臀桥', 'Glute bridge', '🍑', 3, 15, 0, 45, 'wPM8icPu6H8'),
  ex('bodyweight', '弓步蹲', 'Lunge', '🚶', 3, 10, 0, 60, '1cS-6KsJW9g'),
  // 力量 Strength
  ex('strength', '哑铃划船', 'Dumbbell row', '🏋️', 3, 10, 8, 75, 'roCP6wCXPqo'),
  ex('strength', '杠铃卧推', 'Bench press', '🏋️', 4, 8, 20, 90, 'hWbUlkb5Ms4'),
  ex('strength', '杠铃背蹲', 'Back squat', '🦵', 4, 6, 40, 120, 'MLoZuAkIyZI'),
  ex('strength', '硬拉', 'Deadlift', '🏗️', 3, 5, 40, 120, 'ZaTM37cfiDs'),
  ex('strength', '杠铃推举', 'Overhead press', '🙌', 3, 8, 20, 90, 'zoN5EH50Dro'),
  // 核心 Core
  ex('core', '平板支撑', 'Plank', '🧘', 3, 30, 0, 45, 'mwlp75MS6Rg', 'sec'),
  ex('core', '死虫', 'Dead bug', '🪲', 3, 10, 0, 45, 'GbSC02oU3To'),
  ex('core', '卷腹', 'Crunch', '🔥', 3, 15, 0, 45, 'ZKw4t23ERuw'),
  // 有氧 Cardio (timed)
  ex('cardio', '开合跳', 'Jumping jacks', '⭐', 3, 45, 0, 30, 'nGaXj3kkmrU', 'sec'),
  ex('cardio', '波比跳', 'Burpee', '⚡', 3, 30, 0, 45, 'zYBkodZ1SRU', 'sec'),
  ex('cardio', '高抬腿', 'High knees', '🏃', 3, 30, 0, 30, 'GjTALVhkSuw', 'sec'),
  // 举重 Olympic weightlifting (%1RM based; reference = snatch PR or C&J PR)
  ex('weightlifting', '抓举', 'Snatch', '🥇', 5, 2, 0, 120, 'VMaBfcRprAU', 'reps', pct('snatch', 75)),
  ex('weightlifting', '力量抓举', 'Power snatch', '⚡', 4, 3, 0, 90, '1Tnl799bCqw', 'reps', pct('snatch', 70)),
  ex('weightlifting', '挺举', 'Clean & jerk', '🥇', 5, 2, 0, 150, 'RP1094HlQOQ', 'reps', pct('cj', 75)),
  ex('weightlifting', '悬垂高翻', 'Hang clean', '🪝', 4, 3, 0, 90, 'n6lRtVV7LYY', 'reps', pct('cj', 65)),
  ex('weightlifting', '抓举拉', 'Snatch pull', '⬆️', 4, 3, 0, 120, 'G1QygZ3Kd3w', 'reps', pct('snatch', 100)),
  ex('weightlifting', '高翻拉', 'Clean pull', '⬆️', 4, 3, 0, 120, 'xx8WkFrST2Y', 'reps', pct('cj', 95)),
  ex('weightlifting', '前蹲', 'Front squat', '🦵', 4, 3, 0, 120, 'nmUof3vszxM', 'reps', pct('cj', 85)),
  ex('weightlifting', '过顶蹲', 'Overhead squat', '🙆', 3, 3, 0, 90, 'BYi-TBOtNTo', 'reps', pct('snatch', 80)),
  ex('weightlifting', '推挺', 'Push jerk', '🚀', 4, 3, 0, 90, 'V1glInnOs7s', 'reps', pct('cj', 70)),
  ex('weightlifting', '分腿挺', 'Split jerk', '🚀', 4, 2, 0, 120, '2GPA-cjUFnA', 'reps', pct('cj', 75)),
];

export const libraryFor = (c: Category) => EXERCISE_LIBRARY.filter((e) => e.category === c);
const byName = (n: string) => EXERCISE_LIBRARY.find((e) => e.nameEn === n)!;

export const fromLibrary = (e: LibraryExercise): Exercise => ({ ...e, id: uid() });

export function seedPlans(): Plan[] {
  const pick = (n: string, patch: Partial<Exercise> = {}): Exercise => ({ ...fromLibrary(byName(n)), ...patch });
  const t = Date.now();
  return [
    { id: uid(), name: '全身入门 A', nameEn: 'Full Body Starter A', category: 'bodyweight', createdAt: t,
      exercises: [pick('Bodyweight squat'), pick('Push-up'), pick('Dumbbell row'), pick('Plank')] },
    { id: uid(), name: '下肢 + 核心 B', nameEn: 'Legs + Core B', category: 'bodyweight', createdAt: t + 1,
      exercises: [pick('Bodyweight squat'), pick('Glute bridge'), pick('Plank')] },
    // Weightlifting samples. Weights are calculated from the PRs entered on the PR screen.
    { id: uid(), name: '举重 · 抓举日', nameEn: 'Weightlifting · Snatch day', category: 'weightlifting', createdAt: t + 2,
      exercises: [pick('Snatch'), pick('Snatch pull'), pick('Overhead squat'), pick('Front squat', { sets: 3, pct: 80 })] },
    { id: uid(), name: '举重 · 挺举日', nameEn: 'Weightlifting · Clean & jerk day', category: 'weightlifting', createdAt: t + 3,
      exercises: [pick('Clean & jerk'), pick('Hang clean'), pick('Push jerk'), pick('Front squat')] },
  ];
}

// Rough estimates for common home-style dishes (marked as estimates in the UI).
export function seedDishes(): Dish[] {
  const d = (name: string, emoji: string, serving: string, kcal: number, protein: number, carbs: number, fat: number): Dish =>
    ({ id: uid(), name, emoji, serving, kcal, protein, carbs, fat });
  return [
    d('番茄炒蛋', '🍳', '1 碗 / bowl', 220, 13, 9, 15),
    d('牛肉面', '🍜', '1 碗 / bowl', 550, 28, 75, 14),
    d('叉烧饭', '🍱', '1 盒 / box', 650, 25, 90, 20),
    d('猪肉白菜饺子', '🥟', '10 个 / pcs', 450, 20, 50, 18),
    d('珍珠奶茶（全糖）', '🧋', '500 ml', 350, 3, 60, 10),
  ];
}
