// CSV export of workout history, PR records and diet logs. UTF-8 with BOM so Excel opens Chinese text correctly.
import { Platform, Share } from 'react-native';
import { e1rm } from './lifting';
import { AppData, LIFTS, LiftKey } from './types';
import { dateKey, pad2 } from './util';

type Lang = 'zh' | 'en';

const LIFT_NAME: Record<Lang, Record<LiftKey, string>> = {
  zh: { snatch: '抓举', cj: '挺举', squat: '深蹲', bench: '卧推', deadlift: '硬拉' },
  en: { snatch: 'Snatch', cj: 'Clean & Jerk', squat: 'Squat', bench: 'Bench press', deadlift: 'Deadlift' },
};
const MEAL_NAME: Record<Lang, Record<string, string>> = {
  zh: { breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '加餐' },
  en: { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' },
};

type Section = 'workouts' | 'prs' | 'diet';
const HEAD: Record<Lang, Record<Section, string[]>> = {
  zh: {
    workouts: ['完成日期', '完成时间', '计划', '动作', '组', '次数/秒', '重量 kg', '开始时间'],
    prs: ['项目', '日期', '时间', '重量 kg', '次数', 'e1RM kg'],
    diet: ['日期', '时间', '餐次', '食物', '热量 kcal', '蛋白质 g', '碳水 g', '脂肪 g'],
  },
  en: {
    workouts: ['Date', 'Time', 'Plan', 'Exercise', 'Set', 'Reps/sec', 'Weight kg', 'Started'],
    prs: ['Lift', 'Date', 'Time', 'Weight kg', 'Reps', 'e1RM kg'],
    diet: ['Date', 'Time', 'Meal', 'Food', 'kcal', 'Protein g', 'Carbs g', 'Fat g'],
  },
};
const TITLE: Record<Lang, Record<Section, string>> = {
  zh: { workouts: '训练记录', prs: 'PR 记录', diet: '饮食记录' },
  en: { workouts: 'Workout history', prs: 'PR records', diet: 'Diet logs' },
};

const cell = (v: unknown) => {
  const s = v === undefined || v === null ? '' : String(v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const row = (xs: unknown[]) => xs.map(cell).join(',');
const hm = (ts: number) => { const d = new Date(ts); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const dt = (ts: number) => `${dateKey(new Date(ts))} ${hm(ts)}`;

export function buildCsv(data: Pick<AppData, 'sessions' | 'logs' | 'settings' | 'plans'>, lang: Lang): string {
  const out: string[] = [];
  const H = HEAD[lang];
  const T = TITLE[lang];

  out.push(row([T.workouts]));
  out.push(row(H.workouts));
  const sessions = [...data.sessions].sort((a, b) => a.finishedAt - b.finishedAt);
  for (const s of sessions) {
    const plan = data.plans.find((p) => p.id === s.planId);
    const name = lang === 'en' && plan?.nameEn ? plan.nameEn : s.planName || plan?.name || '';
    const sets = [...s.sets].sort((a, b) => a.doneAt - b.doneAt);
    if (!sets.length) out.push(row([dateKey(new Date(s.finishedAt)), hm(s.finishedAt), name, '', '', '', '', dt(s.startedAt)]));
    for (const x of sets) {
      out.push(row([dateKey(new Date(s.finishedAt)), hm(s.finishedAt), name, x.exerciseName, x.setIndex + 1, x.reps, x.weight, dt(s.startedAt)]));
    }
  }

  out.push('');
  out.push(row([T.prs]));
  out.push(row(H.prs));
  for (const k of LIFTS) {
    const list = [...(data.settings.prs?.[k] ?? [])].sort((a, b) => a.at - b.at);
    for (const p of list) {
      out.push(row([LIFT_NAME[lang][k], dateKey(new Date(p.at)), hm(p.at), p.kg, p.reps ?? 1, e1rm(p.kg, p.reps)]));
    }
  }

  out.push('');
  out.push(row([T.diet]));
  out.push(row(H.diet));
  const logs = [...data.logs].sort((a, b) => (a.date === b.date ? a.createdAt - b.createdAt : a.date < b.date ? -1 : 1));
  for (const l of logs) {
    out.push(row([l.date, hm(l.createdAt), MEAL_NAME[lang][l.meal] ?? l.meal, l.name, l.kcal, l.protein, l.carbs, l.fat]));
  }

  return '\uFEFF' + out.join('\r\n') + '\r\n';
}

export const exportFileName = (d: Date = new Date()) => `repbowl-export-${dateKey(d)}.csv`;

/** Saves the CSV: browser/desktop download; on phones, the share sheet with the CSV text. Returns false if it could not be saved. */
export async function saveCsv(filename: string, csv: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      const g: any = globalThis as any;
      if (!g.document || typeof g.Blob === 'undefined') return false;
      const blob = new g.Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = g.URL.createObjectURL(blob);
      const a = g.document.createElement('a');
      a.href = url;
      a.download = filename;
      a.style.display = 'none';
      g.document.body.appendChild(a);
      a.click();
      setTimeout(() => { a.remove(); g.URL.revokeObjectURL(url); }, 2000);
      return true;
    }
    await Share.share({ title: filename, message: csv });
    return true;
  } catch {
    return false;
  }
}
