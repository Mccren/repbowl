
import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, Chip, ConfirmBtn, H2, Header, Muted, Screen } from '../../components/ui';
import { PrSummary } from '../../components/PrSummary';
import { weightFor, needsMax } from '../../lib/lifting';
import { useStore } from '../../lib/store';
import { CATEGORIES, CATEGORY_ICON, Category } from '../../lib/types';
import { C } from '../../lib/theme';
import { uid } from '../../lib/util';

export default function Plans() {
  const { t, plans, settings, planName, exName, upsertPlan, removePlan, setSettings, startWorkout } = useStore();
  const [filter, setFilter] = useState<Category | 'all'>('all');
  const shown = plans.filter((p) => filter === 'all' || p.category === filter);
  const newPlan = () => {
    const id = uid();
    upsertPlan({ id, name: t('untitled_plan'), exercises: [], category: filter === 'all' ? 'bodybuilding' : filter, createdAt: Date.now() });
    router.push({ pathname: '/plan/[id]', params: { id } });
  };
  return (
    <Screen>
      <Header title={t('plans')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label={t('cat_all')} on={filter === 'all'} onPress={() => setFilter('all')} />
        {CATEGORIES.map((c) => <Chip key={c} label={`${CATEGORY_ICON[c]} ${t(`cat_${c}`)}`} on={filter === c} onPress={() => setFilter(c)} />)}
      </View>
      {filter === 'weightlifting' ? <PrSummary group="wl" /> : null}
      {filter === 'powerlifting' ? <PrSummary group="pl" /> : null}
      {filter === 'combat' ? <Btn kind="soft" title={t('timer_rounds')} onPress={() => router.push({ pathname: '/timer', params: { mode: 'rounds' } })} /> : null}
      {filter === 'fatloss' ? <Btn kind="soft" title={t('timer_interval')} onPress={() => router.push({ pathname: '/timer', params: { mode: 'interval' } })} /> : null}
      <Btn title={t('new_plan')} onPress={newPlan} />
      {shown.map((p) => {
        const isToday = settings.todayPlanId === p.id;
        return (
          <Card key={p.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                {p.category ? <Muted style={{ fontSize: 12 }}>{CATEGORY_ICON[p.category]} {t(`cat_${p.category}`)}</Muted> : null}
                <H2>{planName(p)}</H2>
              </View>
              <Btn small kind={isToday ? 'soft' : 'ghost'} title={isToday ? t('is_today') : t('set_today')} onPress={() => setSettings({ todayPlanId: p.id })} />
            </View>
            <Muted style={{ marginTop: 4 }}>{t('n_ex', { n: p.exercises.length })}</Muted>
            <View style={{ marginTop: 10, gap: 6 }}>
              {p.exercises.map((e) => (
                <Text key={e.id} style={{ color: C.ink }}>
                  {e.icon} {exName(e)} <Text style={{ color: C.muted }}>· {e.sets}×{e.reps}{e.unit === 'sec' ? 's' : ''}{e.pct ? ` · ${e.pct}%` : ''}{weightFor(e, settings.prs) ? ` · ${weightFor(e, settings.prs)} kg` : needsMax(e, settings.prs) ? ' · — kg' : ''} · {e.restSec}s</Text>
                </Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <Btn small title={t('start')} disabled={!p.exercises.length} onPress={() => { startWorkout(p.id); router.push('/workout'); }} />
              <Btn small kind="soft" title={t('edit')} onPress={() => router.push({ pathname: '/plan/[id]', params: { id: p.id } })} />
              <Btn small kind="ghost" title={t('duplicate')} onPress={() => upsertPlan({ ...p, id: uid(), name: p.name + t('copy_suffix'), nameEn: p.nameEn ? p.nameEn + ' (copy)' : undefined, exercises: p.exercises.map((e) => ({ ...e, id: uid() })), createdAt: Date.now() })} />
              <ConfirmBtn title={t('delete')} confirmTitle={t('confirm_delete')} onConfirm={() => removePlan(p.id)} />
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
