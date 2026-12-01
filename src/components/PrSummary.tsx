import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, H2, Muted } from './ui';
import { useStore } from '../lib/store';
import { totals } from '../lib/lifting';
import { C } from '../lib/theme';

type Group = 'wl' | 'pl';

export function PrSummary({ group = 'wl', title = true }: { group?: Group; title?: boolean }) {
  const { t, settings } = useStore();
  const x = totals(settings.prs);
  const cell = (label: string, v: number, strong?: boolean) => (
    <View key={label} style={{ flexBasis: group === 'pl' ? '47%' : '30%', flexGrow: 1, backgroundColor: strong ? C.brandSoft : '#f4f6f5', borderRadius: 12, padding: 10 }}>
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
      <Text style={{ fontWeight: '800', fontSize: 20, color: strong ? C.brand : C.ink, marginTop: 2 }}>{v > 0 ? `${v} kg` : '—'}</Text>
    </View>
  );
  const cells = group === 'wl'
    ? [cell(t('lift_snatch'), x.snatch), cell(t('lift_cj'), x.cj), cell(t('lift_total'), x.total, true)]
    : [cell(t('lift_squat'), x.squat), cell(t('lift_bench'), x.bench), cell(t('lift_deadlift'), x.deadlift), cell(t('total_e1rm'), x.plTotal, true)];
  return (
    <Pressable onPress={() => router.push({ pathname: '/prs', params: { group } })}>
      <Card>
        {title ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <H2>{group === 'wl' ? '🥇' : '🏋️'} {group === 'wl' ? t('mod_pr') : t('cat_powerlifting')}</H2>
            <Text style={{ color: C.brand, fontWeight: '800' }}>{t('pr_open')} ›</Text>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: title ? 12 : 0 }}>{cells}</View>
        {group === 'pl' && x.plActual > 0 ? <Muted style={{ marginTop: 8, fontSize: 12 }}>{t('total_actual')}: {x.plActual} kg</Muted> : null}
      </Card>
    </Pressable>
  );
}
