# RepBowl · 一碗练 — app (v0.2.0)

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

## Categories
Five exercise/plan categories: bodyweight, strength, core, cardio and **weightlifting** (Olympic lifting).
Weightlifting has a 10-move library, %1RM sets (reference = snatch PR, clean & jerk PR, or an own 1RM), a PR screen (`/prs`; snatch + C&J = total) and 2 sample plans. See `src/lib/lifting.ts`.

## Stubbed / not yet built
- Pro purchase (StoreKit/IAP) — prices shown only
- AI photo estimate — master switch + consent dialog only; no AI calls
- Apple Health (P1), CSV export (P1), advanced stats (P1)
