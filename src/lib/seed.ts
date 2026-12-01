import { Category, CATEGORIES, Dish, Exercise, PctRef, Plan } from './types';
import { uid } from './util';

export interface LibraryExercise extends Omit<Exercise, 'id'> {}

// Default videos are public YouTube tutorials (official embed only, never downloaded).
// Every ID was checked with YouTube oEmbed AND playableInEmbed = true. Users can replace any of them.
const ex = (category: Category, name: string, nameEn: string, icon: string, sets: number, reps: number, weight: number, restSec: number, videoId?: string, unit: 'reps' | 'sec' = 'reps', extra: Partial<Exercise> = {}): LibraryExercise =>
  ({ category, name, nameEn, icon, sets, reps, weight, restSec, unit, videoId, ...extra });
const pct = (pctOf: PctRef, p: number): Partial<Exercise> => ({ pctOf, pct: p });
const C = 'combat', B = 'bodybuilding', P = 'powerlifting', F = 'fatloss', W = 'weightlifting';

export const EXERCISE_LIBRARY: LibraryExercise[] = [
  // 搏击 Combat / MMA conditioning. Rounds are timed: sets = rounds, reps = seconds of work.
  ex(C, '空击（影子拳）', 'Shadowboxing', '🥊', 4, 180, 0, 60, 'J4j3AOVWuHE', 'sec'),
  ex(C, '沙袋回合', 'Heavy bag rounds', '🥊', 5, 180, 0, 60, 'cdoDVmsU9Mg', 'sec'),
  ex(C, '步法训练', 'Footwork drills', '👟', 3, 120, 0, 45, 'zhWfajP4EVU', 'sec'),
  ex(C, '防摔（Sprawl）', 'Sprawls', '🤼', 4, 30, 0, 30, 'SvH2M8ULJkY', 'sec'),
  ex(C, '跳绳', 'Jump rope', '🪢', 4, 120, 0, 30, '03DAiCHjhxs', 'sec'),
  ex(C, '战绳', 'Battle ropes', '🌊', 5, 30, 0, 30, 'smelma3L9xc', 'sec'),
  ex(C, '颈部强化', 'Neck strengthening', '🧣', 3, 30, 0, 30, 'NTjoBShF4Eo', 'sec'),
  ex(C, '药球砸地', 'Medicine ball slam', '🏐', 3, 12, 0, 45, 'QxYhFwMd1Ks'),
  ex(C, '抱腿摔练习', 'Double-leg shots', '🤼', 4, 45, 0, 30, 'KpKMEJ1QoDA', 'sec'),
  ex(C, '沙袋鞭腿', 'Roundhouse kick on bag', '🦵', 4, 120, 0, 45, 'Tnu_dHsxebw', 'sec'),
  ex(C, '俄罗斯转体（核心）', 'Russian twist (core)', '🌀', 3, 20, 0, 30, 'iFQV6q4xRXM'),
  // 健美 Bodybuilding: isolation / hypertrophy, 8-15 reps
  ex(B, '上斜哑铃卧推', 'Incline dumbbell press', '💪', 4, 10, 0, 90, '8fXfwG4ftaQ'),
  ex(B, '哑铃肩推', 'Dumbbell shoulder press', '🙌', 3, 10, 0, 90, 'k6tzKisR3NY'),
  ex(B, '哑铃侧平举', 'Lateral raise', '🪽', 4, 15, 0, 60, 'Kl3LEzQ5Zqs'),
  ex(B, '绳索下压（三头）', 'Triceps pushdown', '⬇️', 3, 12, 0, 60, '1FjkhpZsaxc'),
  ex(B, '高位下拉', 'Lat pulldown', '🧲', 4, 10, 0, 90, 'bNmvKpJSWKM'),
  ex(B, '坐姿绳索划船', 'Seated cable row', '🚣', 3, 12, 0, 75, 'qD1WZ5pSuvk'),
  ex(B, '杠铃弯举', 'Barbell curl', '💪', 3, 10, 0, 60, '54x2WF1_Suc'),
  ex(B, '锤式弯举', 'Hammer curl', '🔨', 3, 12, 0, 60, 'BRVDS6HVR9Q'),
  ex(B, '腿举', 'Leg press', '🦵', 4, 12, 0, 90, 'nDh_BlnLCGc'),
  ex(B, '俯卧腿弯举', 'Lying leg curl', '🦵', 3, 12, 0, 60, 'lGNeJsdqJwg'),
  ex(B, '罗马尼亚硬拉', 'Romanian deadlift', '🏗️', 3, 10, 0, 90, '5rIqP63yWFg'),
  ex(B, '站姿提踵', 'Standing calf raise', '🦶', 4, 15, 0, 45, 'fZYTVO9-Ggk'),
  // 力量举/健力 Powerlifting: squat, bench, deadlift + accessories. %1RM uses your squat/bench/deadlift e1RM.
  ex(P, '深蹲', 'Back squat', '🏋️', 5, 5, 0, 180, 'MLoZuAkIyZI', 'reps', pct('squat', 75)),
  ex(P, '卧推', 'Bench press', '🏋️', 5, 5, 0, 180, 'hWbUlkb5Ms4', 'reps', pct('bench', 75)),
  ex(P, '硬拉', 'Deadlift', '🏗️', 3, 5, 0, 180, 'ZaTM37cfiDs', 'reps', pct('deadlift', 75)),
  ex(P, '停顿深蹲', 'Pause squat', '⏸️', 3, 4, 0, 150, 'nknf16JJTZo', 'reps', pct('squat', 70)),
  ex(P, '窄距卧推', 'Close-grip bench press', '🤏', 3, 8, 0, 120, 'xXd7sddHGa0', 'reps', pct('bench', 65)),
  ex(P, '相扑硬拉', 'Sumo deadlift', '🏗️', 3, 4, 0, 180, 'LGIS9vs65Sk', 'reps', pct('deadlift', 75)),
  ex(P, '罗马尼亚硬拉', 'Romanian deadlift', '🏗️', 3, 8, 0, 120, '5rIqP63yWFg', 'reps', pct('deadlift', 60)),
  ex(P, '杠铃推举', 'Overhead press', '🙌', 3, 8, 0, 120, 'zoN5EH50Dro'),
  ex(P, '杠铃划船', 'Barbell row', '🚣', 4, 8, 0, 90, 'Nqh7q3zDCoQ'),
  ex(P, '引体向上', 'Pull-up', '🧗', 4, 6, 0, 90, 'OEXosPwzFdc'),
  ex(P, '腿举', 'Leg press', '🦵', 3, 10, 0, 90, 'nDh_BlnLCGc'),
  ex(P, '健腹轮', 'Ab wheel rollout', '🛞', 3, 10, 0, 60, 'MinlHnG7j4k'),
  // 减脂 Fat loss: circuits / HIIT / cardio. Most are timed (sets = rounds, reps = seconds of work).
  ex(F, '波比跳', 'Burpee', '⚡', 4, 40, 0, 20, 'zYBkodZ1SRU', 'sec'),
  ex(F, '开合跳', 'Jumping jacks', '⭐', 4, 40, 0, 20, 'nGaXj3kkmrU', 'sec'),
  ex(F, '高抬腿', 'High knees', '🏃', 4, 40, 0, 20, 'GjTALVhkSuw', 'sec'),
  ex(F, '登山跑', 'Mountain climbers', '⛰️', 4, 40, 0, 20, 'hZb6jTbCLeE', 'sec'),
  ex(F, '深蹲跳', 'Jump squat', '🦘', 4, 40, 0, 20, 'h5TmdMMtIT4', 'sec'),
  ex(F, '壶铃摇摆', 'Kettlebell swing', '🔔', 4, 15, 0, 30, 'DqkYuWR4zRI'),
  ex(F, '跳绳', 'Jump rope', '🪢', 4, 60, 0, 30, 'kDOGb9C5kp0', 'sec'),
  ex(F, '滑冰跳', 'Skater hops', '⛸️', 3, 40, 0, 20, 'P9IAAME-1zw', 'sec'),
  ex(F, '自重深蹲', 'Bodyweight squat', '🦵', 3, 15, 0, 30, 'PlDqgNcJJ2U'),
  ex(F, '俯卧撑', 'Push-up', '💪', 3, 12, 0, 30, 'WDIpL0pjun0'),
  ex(F, '弓步蹲', 'Lunge', '🚶', 3, 12, 0, 30, '1cS-6KsJW9g'),
  ex(F, '平板支撑', 'Plank', '🧘', 3, 40, 0, 20, 'mwlp75MS6Rg', 'sec'),
  // 举重 Olympic weightlifting (%1RM based; reference = snatch PR or C&J PR)
  ex(W, '抓举', 'Snatch', '🥇', 5, 2, 0, 120, 'VMaBfcRprAU', 'reps', pct('snatch', 75)),
  ex(W, '力量抓举', 'Power snatch', '⚡', 4, 3, 0, 90, '1Tnl799bCqw', 'reps', pct('snatch', 70)),
  ex(W, '挺举', 'Clean & jerk', '🥇', 5, 2, 0, 150, 'RP1094HlQOQ', 'reps', pct('cj', 75)),
  ex(W, '悬垂高翻', 'Hang clean', '🪝', 4, 3, 0, 90, 'n6lRtVV7LYY', 'reps', pct('cj', 65)),
  ex(W, '抓举拉', 'Snatch pull', '⬆️', 4, 3, 0, 120, 'G1QygZ3Kd3w', 'reps', pct('snatch', 100)),
  ex(W, '高翻拉', 'Clean pull', '⬆️', 4, 3, 0, 120, 'xx8WkFrST2Y', 'reps', pct('cj', 95)),
  ex(W, '前蹲', 'Front squat', '🦵', 4, 3, 0, 120, 'nmUof3vszxM', 'reps', pct('cj', 85)),
  ex(W, '过顶蹲', 'Overhead squat', '🙆', 3, 3, 0, 90, 'BYi-TBOtNTo', 'reps', pct('snatch', 80)),
  ex(W, '推挺', 'Push jerk', '🚀', 4, 3, 0, 90, 'V1glInnOs7s', 'reps', pct('cj', 70)),
  ex(W, '分腿挺', 'Split jerk', '🚀', 4, 2, 0, 120, '2GPA-cjUFnA', 'reps', pct('cj', 75)),
];

export const libraryFor = (c: Category) => EXERCISE_LIBRARY.filter((e) => e.category === c);
const lib = (c: Category, nameEn: string) => EXERCISE_LIBRARY.find((e) => e.category === c && e.nameEn === nameEn)!;

export const fromLibrary = (e: LibraryExercise): Exercise => ({ ...e, id: uid() });

/** 1-2 sample plans per category. Weights for %1RM exercises are calculated from the PRs the user enters. */
export function seedPlansFor(cat: Category): Plan[] {
  const pick = (c: Category, n: string, patch: Partial<Exercise> = {}): Exercise => ({ ...fromLibrary(lib(c, n)), ...patch });
  const t = Date.now() + CATEGORIES.indexOf(cat) * 10;
  const mk = (i: number, name: string, nameEn: string, exercises: Exercise[]): Plan => ({ id: uid(), name, nameEn, category: cat, exercises, createdAt: t + i });
  switch (cat) {
    case 'combat':
      return [
        mk(0, '搏击 · 拳击体能日', 'Combat · Boxing conditioning', [
          pick('combat', 'Shadowboxing', { sets: 3 }), pick('combat', 'Heavy bag rounds'), pick('combat', 'Footwork drills'),
          pick('combat', 'Sprawls'), pick('combat', 'Neck strengthening'), pick('combat', 'Russian twist (core)'),
        ]),
        mk(1, '搏击 · MMA 摔跤 + 踢击', 'Combat · MMA wrestling + kicks', [
          pick('combat', 'Double-leg shots'), pick('combat', 'Sprawls'), pick('combat', 'Roundhouse kick on bag'),
          pick('combat', 'Battle ropes'), pick('combat', 'Medicine ball slam'),
        ]),
      ];
    case 'bodybuilding':
      return [
        mk(0, '健美 · PPL 推日', 'Bodybuilding · PPL push', [
          pick('bodybuilding', 'Incline dumbbell press'), pick('bodybuilding', 'Dumbbell shoulder press'),
          pick('bodybuilding', 'Lateral raise'), pick('bodybuilding', 'Triceps pushdown'),
        ]),
        mk(1, '健美 · 上下肢（下肢日）', 'Bodybuilding · Upper/lower (lower)', [
          pick('bodybuilding', 'Leg press'), pick('bodybuilding', 'Romanian deadlift'),
          pick('bodybuilding', 'Lying leg curl'), pick('bodybuilding', 'Standing calf raise'),
        ]),
      ];
    case 'powerlifting':
      return [
        mk(0, '力量举 · 深蹲 + 卧推日', 'Powerlifting · Squat + bench day', [
          pick('powerlifting', 'Back squat'), pick('powerlifting', 'Bench press'),
          pick('powerlifting', 'Close-grip bench press'), pick('powerlifting', 'Barbell row'),
        ]),
        mk(1, '力量举 · 硬拉日', 'Powerlifting · Deadlift day', [
          pick('powerlifting', 'Deadlift', { sets: 4, reps: 3, pct: 80 }), pick('powerlifting', 'Romanian deadlift'),
          pick('powerlifting', 'Pull-up'), pick('powerlifting', 'Ab wheel rollout'),
        ]),
      ];
    case 'fatloss':
      return [
        mk(0, '减脂 · HIIT 20 分钟', 'Fat loss · 20-min HIIT', [
          pick('fatloss', 'Burpee'), pick('fatloss', 'Jump squat'), pick('fatloss', 'Mountain climbers'), pick('fatloss', 'High knees'),
        ]),
        mk(1, '减脂 · 全身循环', 'Fat loss · Full-body circuit', [
          pick('fatloss', 'Bodyweight squat'), pick('fatloss', 'Push-up'), pick('fatloss', 'Lunge'),
          pick('fatloss', 'Kettlebell swing'), pick('fatloss', 'Plank'), pick('fatloss', 'Jump rope'),
        ]),
      ];
    case 'weightlifting':
      return [
        mk(0, '举重 · 抓举日', 'Weightlifting · Snatch day', [
          pick('weightlifting', 'Snatch'), pick('weightlifting', 'Snatch pull'), pick('weightlifting', 'Overhead squat'),
          pick('weightlifting', 'Front squat', { sets: 3, pct: 80 }),
        ]),
        mk(1, '举重 · 挺举日', 'Weightlifting · Clean & jerk day', [
          pick('weightlifting', 'Clean & jerk'), pick('weightlifting', 'Hang clean'), pick('weightlifting', 'Push jerk'), pick('weightlifting', 'Front squat'),
        ]),
      ];
  }
}
export const seedPlans = (): Plan[] => CATEGORIES.flatMap(seedPlansFor);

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
