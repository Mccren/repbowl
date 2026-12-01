import { Dish, Exercise, Plan } from './types';
import { uid } from './util';

export interface LibraryExercise extends Omit<Exercise, 'id'> {}

// Default videos come from the HTML prototype; users can replace them with their own link.
export const EXERCISE_LIBRARY: LibraryExercise[] = [
  { name: '自重深蹲', nameEn: 'Bodyweight squat', icon: '🦵', sets: 3, reps: 12, weight: 0, restSec: 60, unit: 'reps', videoId: 'PlDqgNcJJ2U' },
  { name: '俯卧撑', nameEn: 'Push-up', icon: '💪', sets: 3, reps: 10, weight: 0, restSec: 60, unit: 'reps', videoId: 'WDIpL0pjun0' },
  { name: '哑铃划船', nameEn: 'Dumbbell row', icon: '🏋️', sets: 3, reps: 10, weight: 8, restSec: 75, unit: 'reps', videoId: 'roCP6wCXPqo' },
  { name: '臀桥', nameEn: 'Glute bridge', icon: '🍑', sets: 3, reps: 15, weight: 0, restSec: 45, unit: 'reps', videoId: 'wPM8icPu6H8' },
  { name: '平板支撑', nameEn: 'Plank', icon: '🧘', sets: 3, reps: 30, weight: 0, restSec: 45, unit: 'sec', videoId: 'mwlp75MS6Rg' },
];

export const fromLibrary = (e: LibraryExercise): Exercise => ({ ...e, id: uid() });

export function seedPlans(): Plan[] {
  const pick = (i: number) => fromLibrary(EXERCISE_LIBRARY[i]);
  return [
    { id: uid(), name: '全身入门 A', nameEn: 'Full Body Starter A', exercises: [pick(0), pick(1), pick(2), pick(4)], createdAt: Date.now() },
    { id: uid(), name: '下肢 + 核心 B', nameEn: 'Legs + Core B', exercises: [pick(0), pick(3), pick(4)], createdAt: Date.now() + 1 },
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
