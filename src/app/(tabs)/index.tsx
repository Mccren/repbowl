import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Btn, Card, H2, Header, Muted, Screen, s } from '../../components/ui';
import { useStore } from '../../lib/store';
import { last7 } from '../../lib/selectors';
import { C } from '../../lib/theme';
import { HomeModuleKey } from '../../lib/types';
import { dateKey } from '../../lib/util';
import { PrSummary } from '../../components/PrSummary';
import { KcalCard } from '../../components/KcalCard';
import { HolidayHomeBlock } from '../../components/HolidayHome';

export default function Home() {
  const st = useStore();
  const { t, lang, settings } = st;
  const now = new Date();
  const dateStr = now.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-NZ', { month: 'long', day: 'numeric', weekday: 'long' });

  const modules: Record<HomeModuleKey, () => React.ReactNode> = {
    plan: () => <PlanCard />,
    kcal: () => <KcalCard />,
    week: () => <WeekCard />,
    water: () => <WaterCard />,
    pr: () => <PrSummary group="wl" />,
    plpr: () => <PrSummary group="pl" />,
  };
  return (
    <Screen>
      <Header title={t('hello')} sub={dateStr} />
      <HolidayHomeBlock />
      {settings.homeModules.filter((m) => m.on).map((m) => (
        <React.Fragment key={m.key}>{modules[m.key]()}</React.Fragment>
      ))}
      <Btn kind="ghost" title={t('edit_home')} onPress={() => router.push('/home-edit')} />
      <Muted style={{ textAlign: 'center', fontSize: 12 }}>{t('local_note')}</Muted>
    </Screen>
  );
}

function PlanCard() {
  const { t, plans, settings, planName, exName, startWorkout } = useStore();
  const plan = plans.find((p) => p.id === settings.todayPlanId) ?? plans[0];
  const active = settings.active;
  return (
    <LinearGradient colors={[C.brand, C.brand2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 20 }}>
      <Text style={{ color: '#d7f3ee', fontSize: 14 }}>{t('today_plan')}</Text>
      {plan ? (
        <>
          <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 6 }}>{planName(plan)}</Text>
          <Text style={{ color: '#e6faf6', marginTop: 6 }} numberOfLines={2}>
            {t('n_ex', { n: plan.exercises.length })} · {plan.exercises.map(exName).join(' · ')}
          </Text>
          <Btn kind="white" style={{ alignSelf: 'flex-start', marginTop: 16 }} title={active ? t('continue_workout') : t('start_workout')}
            onPress={() => { if (!active) startWorkout(plan.id); router.push('/workout'); }} />
        </>
      ) : (
        <Btn kind="white" style={{ alignSelf: 'flex-start', marginTop: 12 }} title={t('no_plan')} onPress={() => router.push('/plans')} />
      )}
    </LinearGradient>
  );
}

function WeekCard() {
  const { t, sessions } = useStore();
  const days = last7(sessions);
  const names = t('weekdays').split(',');
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <H2>{t('week_workouts')}</H2>
        <Text style={{ fontWeight: '800', color: C.muted }}>{t('n_times', { n: days.filter((d) => d.done).length })}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
        {days.map((d) => (
          <View key={d.key} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <View style={{ width: '100%', aspectRatio: 1.1, borderRadius: 12, backgroundColor: d.done ? C.brand2 : '#eef1f0' }} />
            <Text style={s.small}>{names[d.dow]}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

function WaterCard() {
  const { t, settings, setSettings } = useStore();
  const key = dateKey();
  const n = settings.water[key] ?? 0;
  const g = settings.waterGoal;
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <H2>{t('water')}</H2>
        <Text style={{ fontWeight: '800', color: C.muted }}>{t('cups', { n, g })}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, marginTop: 12 }}>
        {Array.from({ length: g }).map((_, i) => (
          <Pressable key={i} accessibilityLabel={`cup ${i + 1}`} onPress={() => setSettings({ water: { ...settings.water, [key]: n === i + 1 ? i : i + 1 } })}
            style={{ flex: 1, height: 36, borderRadius: 10, backgroundColor: i < n ? C.water : '#e7eeec' }} />
        ))}
      </View>
    </Card>
  );
}
