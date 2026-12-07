/**
 * Date-driven holiday themes and challenges.
 * To add a holiday: append an entry to HOLIDAYS (windows, accents, greeting)
 * and optional challenges in CHALLENGES. Windows accept 'YYYY-MM-DD' (one year)
 * or 'MM-DD' (repeats every year, and may wrap past 31 Dec, e.g. 12-01..01-05).
 * Higher `priority` wins when two windows overlap.
 */
import { dateKey } from './util';
import type { Session } from './types';

export type Ymd = string;

export interface DateWindow {
  /** Inclusive start. 'YYYY-MM-DD' is a specific year; 'MM-DD' recurs every year. */
  start: Ymd;
  /** Inclusive end, same format as start. */
  end: Ymd;
}

export type ThemeAccents = Partial<{
  bg: string;
  card: string;
  ink: string;
  muted: string;
  line: string;
  brand: string;
  brand2: string;
  brandSoft: string;
  warn: string;
  red: string;
  water: string;
  chip: string;
  gold: string;
}>;

export interface HolidayDef {
  id: string;
  /** Higher number wins when two holidays overlap. */
  priority: number;
  windows: DateWindow[];
  emoji: string;
  greetingZh: string;
  greetingEn: string;
  subZh: string;
  subEn: string;
  accents: ThemeAccents;
}

export interface ChallengeDef {
  id: string;
  /** Used when a dev preview forces this holiday: show its challenges even outside the window. */
  holidayId: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  /** Distinct local days with a finished workout. */
  target: number;
  windows: DateWindow[];
}

export const HOLIDAY_PREVIEW_AUTO = 'auto';
export type HolidayPreview = typeof HOLIDAY_PREVIEW_AUTO | string;

function parsePart(s: string): { y?: number; m: number; d: number } {
  const p = s.split('-').map(Number);
  if (p.length === 3) return { y: p[0], m: p[1], d: p[2] };
  return { m: p[0], d: p[1] };
}

const ord = (y: number, m: number, d: number) => y * 10000 + m * 100 + d;

/** True when `date` (local timezone) falls inside the window, inclusive. */
export function inWindow(date: Date, w: DateWindow): boolean {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const start = parsePart(w.start);
  const end = parsePart(w.end);
  if (start.y != null && end.y != null) {
    const n = ord(y, m, d);
    return n >= ord(start.y, start.m, start.d) && n <= ord(end.y, end.m, end.d);
  }
  const md = m * 100 + d;
  const a = start.m * 100 + start.d;
  const b = end.m * 100 + end.d;
  if (a <= b) return md >= a && md <= b;
  return md >= a || md <= b;
}

export function inAnyWindow(date: Date, windows: DateWindow[]): boolean {
  return windows.some((w) => inWindow(date, w));
}

/**
 * Christmas / New Year: teal stays the main brand, with warm cream and a little gold.
 * Chinese New Year + Lantern Festival: deep red and gold, still readable, not neon.
 */
export const HOLIDAYS: HolidayDef[] = [
  {
    id: 'christmas',
    priority: 50,
    windows: [{ start: '12-01', end: '01-05' }],
    emoji: '🎄',
    greetingZh: '圣诞快乐，新年好',
    greetingEn: 'Happy holidays',
    subZh: '训练到新年，给自己一份好状态',
    subEn: 'Train through the holidays — a gift to your future self',
    accents: {
      bg: '#f6f3ee',
      brand: '#0f766e',
      brand2: '#b8892e',
      brandSoft: '#f3ead7',
      chip: '#f1e8d6',
      line: '#e6dcc8',
      gold: '#c4a35a',
    },
  },
  {
    id: 'cny',
    priority: 80,
    // Lunar New Year's Day 2027 is 6 Feb. Add a new window when the next year's date is known.
    windows: [{ start: '2027-01-29', end: '2027-02-20' }],
    emoji: '🧧',
    greetingZh: '春节快乐，新年开练',
    greetingEn: 'Happy Chinese New Year',
    subZh: '新的一年，从今天的训练开始',
    subEn: 'A new year, starting with today’s workout',
    accents: {
      bg: '#faf6f0',
      brand: '#9f2d20',
      brand2: '#c7a13a',
      brandSoft: '#f8efe3',
      chip: '#f6ecd8',
      line: '#ead9b8',
      gold: '#d4a017',
    },
  },
  {
    id: 'lantern',
    priority: 90,
    // 15th day of the first lunar month: 20 Feb 2027.
    windows: [{ start: '2027-02-19', end: '2027-02-21' }],
    emoji: '🏮',
    greetingZh: '元宵快乐',
    greetingEn: 'Happy Lantern Festival',
    subZh: '月圆人圆，今晚也练圆满',
    subEn: 'A round of training for a round full moon',
    accents: {
      bg: '#faf6f0',
      brand: '#9f2d20',
      brand2: '#d4a017',
      brandSoft: '#f8efe3',
      chip: '#f6ecd8',
      line: '#ead9b8',
      gold: '#e0b525',
    },
  },
];

export const CHALLENGES: ChallengeDef[] = [
  {
    id: 'xmas12',
    holidayId: 'christmas',
    titleZh: '圣诞十二日训练',
    titleEn: '12 Days of Christmas',
    bodyZh: '12 月 1 日到 1 月 5 日，完成 12 个训练日。打卡来自你完成本地训练的日期。',
    bodyEn: 'Complete 12 workout days between 1 Dec and 5 Jan. Days are counted from workouts you finish on this device.',
    target: 12,
    windows: [{ start: '12-01', end: '01-05' }],
  },
  {
    id: 'ny30',
    holidayId: 'christmas',
    titleZh: '新年 30 日挑战',
    titleEn: 'New Year 30-day challenge',
    bodyZh: '1 月 1 日到 1 月 30 日，完成 30 个训练日。节日配色在 1 月 5 日结束后会回到日常，挑战会继续。',
    bodyEn: 'Complete 30 workout days from 1 to 30 Jan. Festive colours end on 5 Jan; the challenge keeps going.',
    target: 30,
    windows: [{ start: '01-01', end: '01-30' }],
  },
  {
    id: 'cny8',
    holidayId: 'cny',
    titleZh: '新年开练',
    titleEn: 'New Year, start training',
    bodyZh: '春节期间（2027 年 1 月 29 日到 2 月 20 日）完成 8 个训练日。八，发。',
    bodyEn: 'Complete 8 workout days during Chinese New Year 2027 (29 Jan – 20 Feb).',
    target: 8,
    windows: [{ start: '2027-01-29', end: '2027-02-20' }],
  },
  {
    id: 'lantern1',
    holidayId: 'lantern',
    titleZh: '元宵也练',
    titleEn: 'Train on Lantern Festival',
    bodyZh: '元宵前后三天（2 月 19–21 日）完成一次训练即可。',
    bodyEn: 'Finish one workout between 19 and 21 Feb 2027.',
    target: 1,
    windows: [{ start: '2027-02-19', end: '2027-02-21' }],
  },
];

export const holidayById = (id: string) => HOLIDAYS.find((h) => h.id === id);

/** Active holiday for a local date, or a forced preview id. `enabled` is the 节日主题 switch. */
export function resolveHoliday(date: Date, enabled: boolean, preview: HolidayPreview = HOLIDAY_PREVIEW_AUTO): HolidayDef | null {
  if (preview && preview !== HOLIDAY_PREVIEW_AUTO) return holidayById(preview) ?? null;
  if (!enabled) return null;
  const hits = HOLIDAYS.filter((h) => inAnyWindow(date, h.windows));
  if (!hits.length) return null;
  return hits.sort((a, b) => b.priority - a.priority)[0];
}

/** Challenges to show today. A preview id shows that holiday's challenges even out of season. */
export function visibleChallenges(date: Date, enabled: boolean, preview: HolidayPreview = HOLIDAY_PREVIEW_AUTO): ChallengeDef[] {
  if (preview && preview !== HOLIDAY_PREVIEW_AUTO) return CHALLENGES.filter((c) => c.holidayId === preview);
  if (!enabled) return [];
  return CHALLENGES.filter((c) => inAnyWindow(date, c.windows));
}

export interface ChallengeProgress {
  challenge: ChallengeDef;
  dates: string[];
  count: number;
  target: number;
  done: boolean;
}

export function challengeProgress(ch: ChallengeDef, sessions: Session[]): ChallengeProgress {
  const days = new Set<string>();
  for (const s of sessions) {
    const d = new Date(s.finishedAt);
    if (inAnyWindow(d, ch.windows)) days.add(dateKey(d));
  }
  const dates = [...days].sort();
  return { challenge: ch, dates, count: dates.length, target: ch.target, done: dates.length >= ch.target };
}
