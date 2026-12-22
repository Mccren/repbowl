# RepBowl · 一碗练 — app (v0.5.0)

Expo SDK 58 + React Native 0.88 + TypeScript + expo-router. No account, no backend, no payments.

## Run
```bash
npm install
npx expo start          # scan the QR code with Expo Go, or press w for the web preview
npx tsc --noEmit        # typecheck
npx expo export --platform web   # static web build in dist/
```

## Structure
- `src/app/(tabs)/` — Home, Plans, Workout, Food, Settings tabs
- `src/app/plan/[id].tsx` plan editor · `dish.tsx` manual log / my dish · `scan.tsx` barcode · `pro.tsx` pricing placeholder · `home-edit.tsx`
- `src/lib/repo.ts` — on-device SQLite (expo-sqlite); `repo.web.ts` — localStorage for the web preview only
- `src/lib/i18n.ts` — zh / en strings · `off.ts` Open Food Facts · `youtube.ts` link parsing + oEmbed check · `reminders.ts` local notifications
- `*.web.tsx` files replace native-only pieces (WebView, camera) in the browser preview

## Categories (exactly five)
- 🥊 **Combat / 搏击** — 11 moves, round timer (default 3:00 rounds / 1:00 rest, adjustable rounds)
- 💪 **Bodybuilding / 健美** — 12 isolation/hypertrophy moves, 8–15 reps
- 🏋️ **Powerlifting / 力量举/健力** — 12 moves, %1RM sets, PR log with e1RM (Epley) and squat+bench+deadlift total
- 🔥 **Fat loss / 减脂** — 12 circuit/HIIT moves, interval timer (default 40s work / 20s rest × 8)
- 🥇 **Weightlifting / 举重** — 10 Olympic-lift moves, %1RM sets, snatch / C&J PRs + total

Each has 2 sample plans. Old v0.1/v0.2 categories migrate automatically (strength→powerlifting, core→bodybuilding, bodyweight/cardio/none→fat loss). See `src/lib/seed.ts`, `lifting.ts`, `src/app/timer.tsx`, `src/app/prs.tsx`.

## Holiday themes
Date-driven accents, a home greeting and a workout-day challenge. Definitions live in `src/lib/holidays.ts` (add a window + accents to add a holiday).
- Christmas / New Year: 1 Dec – 5 Jan (12-day streak). A 30-day New Year challenge runs 1–30 Jan even after the colours go back to normal.
- Chinese New Year 2027: 29 Jan – 20 Feb (New Year's Day is 6 Feb), plus Lantern Festival 19–21 Feb 2027 (the 15th day of the first lunar month is 20 Feb).
- Settings: 「节日主题」 is on by default, with a dev preview override.

## Stubbed / not yet built
- Pro purchase (StoreKit/IAP) — prices shown only
- AI photo estimate — master switch + consent dialog only; no AI calls
- Apple Health (P1), advanced stats (P1)

## v0.5.0
- Timer sounds (Web Audio bells / beeps) for the round timer, interval timer and rest countdown; Settings toggle 「计时器提示音」, on by default.
- Interval timer says 「轮」 instead of 「回合」.
- Settings → export data: real CSV (workout history, PR records, diet logs), UTF-8 with BOM for Excel.
