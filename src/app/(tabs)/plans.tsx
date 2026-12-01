
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, ConfirmBtn, H2, Header, Muted, Screen } from '../../components/ui';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { uid } from '../../lib/util';

export default function Plans() {
  const { t, plans, settings, planName, exName, upsertPlan, removePlan, setSettings, startWorkout } = useStore();
  const newPlan = () => {
    const id = uid();
    upsertPlan({ id, name: t('untitled_plan'), exercises: [], createdAt: Date.now() });
    router.push({ pathname: '/plan/[id]', params: { id } });
  };
  return (
    <Screen>
      <Header title={t('plans')} />
      <Btn title={t('new_plan')} onPress={newPlan} />
      {plans.map((p) => {
        const isToday = settings.todayPlanId === p.id;
        return (
          <Card key={p.id}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <H2 style={{ flex: 1 }}>{planName(p)}</H2>
              <Btn small kind={isToday ? 'soft' : 'ghost'} title={isToday ? t('is_today') : t('set_today')} onPress={() => setSettings({ todayPlanId: p.id })} />
            </View>
            <Muted style={{ marginTop: 4 }}>{t('n_ex', { n: p.exercises.length })}</Muted>
            <View style={{ marginTop: 10, gap: 6 }}>
              {p.exercises.map((e) => (
                <Text key={e.id} style={{ color: C.ink }}>
                  {e.icon} {exName(e)} <Text style={{ color: C.muted }}>· {e.sets}×{e.reps}{e.unit === 'sec' ? 's' : ''}{e.weight ? ` · ${e.weight} kg` : ''} · {e.restSec}s</Text>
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
