import { Text, View } from 'react-native';
import { Card, H2, Muted } from './ui';
import { challengeProgress, visibleChallenges, type ChallengeProgress, type HolidayDef } from '../lib/holidays';
import { useStore } from '../lib/store';
import { C, useTheme } from '../lib/theme';

export function HolidayBanner({ holiday }: { holiday: HolidayDef }) {
  const { lang } = useStore();
  const primary = lang === 'zh' ? holiday.greetingZh : holiday.greetingEn;
  const secondary = lang === 'zh' ? holiday.greetingEn : holiday.greetingZh;
  const sub = lang === 'zh' ? holiday.subZh : holiday.subEn;
  return (
    <View
      style={{
        borderRadius: 20,
        padding: 16,
        backgroundColor: C.brandSoft,
        borderWidth: 1,
        borderColor: C.gold ?? C.brand2,
      }}
    >
      <Text style={{ fontSize: 15 }}>{holiday.emoji}</Text>
      <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink, marginTop: 4 }}>{primary}</Text>
      <Text style={{ fontSize: 13, fontWeight: '600', color: C.brand, marginTop: 2 }}>{secondary}</Text>
      <Muted style={{ marginTop: 6 }}>{sub}</Muted>
    </View>
  );
}

export function ChallengeCard({ progress }: { progress: ChallengeProgress }) {
  const { t, lang } = useStore();
  const ch = progress.challenge;
  const title = lang === 'zh' ? ch.titleZh : ch.titleEn;
  const body = lang === 'zh' ? ch.bodyZh : ch.bodyEn;
  const ratio = progress.target > 0 ? progress.count / progress.target : 0;
  return (
    <Card style={{ backgroundColor: C.brandSoft, borderWidth: 1, borderColor: C.line }}>
      <H2>{title}</H2>
      <Muted style={{ marginTop: 6, fontSize: 13 }}>{body}</Muted>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 12 }}>
        <Text style={{ fontWeight: '800', color: C.brand, fontSize: 16 }}>
          {progress.done ? t('challenge_done') : t('challenge_progress', { n: progress.count, t: progress.target })}
        </Text>
        {progress.done ? <Text style={{ fontSize: 18 }}>🎁</Text> : null}
      </View>
      <View style={{ height: 10, borderRadius: 99, backgroundColor: '#ffffffaa', overflow: 'hidden', marginTop: 8 }}>
        <View style={{ height: '100%', width: `${Math.min(100, Math.max(0, ratio * 100))}%`, backgroundColor: C.brand2, borderRadius: 99 }} />
      </View>
      {progress.target <= 16 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {Array.from({ length: progress.target }).map((_, i) => (
            <View
              key={i}
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: i < progress.count ? C.brand : '#ffffffcc',
                borderWidth: 1,
                borderColor: i < progress.count ? C.brand : C.line,
              }}
            />
          ))}
        </View>
      ) : null}
      <Muted style={{ fontSize: 12, marginTop: 10 }}>{t('challenge_local')}</Muted>
    </Card>
  );
}

/** Greeting banner + any in-season (or previewed) challenge cards. */
export function HolidayHomeBlock() {
  const { settings, sessions } = useStore();
  const { holiday } = useTheme();
  const challenges = visibleChallenges(new Date(), settings.holidayTheme !== false, settings.holidayPreview ?? 'auto');
  if (!holiday && !challenges.length) return null;
  return (
    <View style={{ gap: 14 }}>
      {holiday ? <HolidayBanner holiday={holiday} /> : null}
      {challenges.map((ch) => <ChallengeCard key={ch.id} progress={challengeProgress(ch, sessions)} />)}
    </View>
  );
}
