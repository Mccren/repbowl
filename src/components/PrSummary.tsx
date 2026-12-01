import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Card, H2, Muted } from './ui';
import { useStore } from '../lib/store';
import { totals } from '../lib/lifting';
import { C } from '../lib/theme';

export function PrSummary({ title = true }: { title?: boolean }) {
  const { t, settings } = useStore();
  const x = totals(settings.prs);
  const cell = (label: string, v: number, strong?: boolean) => (
    <View style={{ flex: 1, backgroundColor: strong ? C.brandSoft : '#f4f6f5', borderRadius: 12, padding: 10 }}>
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
      <Text style={{ fontWeight: '800', fontSize: 20, color: strong ? C.brand : C.ink, marginTop: 2 }}>{v > 0 ? `${v} kg` : '—'}</Text>
    </View>
  );
  return (
    <Pressable onPress={() => router.push('/prs')}>
      <Card>
        {title ? (
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <H2>🥇 {t('prs_title')}</H2>
            <Text style={{ color: C.brand, fontWeight: '800' }}>{t('pr_open')} ›</Text>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: title ? 12 : 0 }}>
          {cell(t('lift_snatch'), x.snatch)}
          {cell(t('lift_cj'), x.cj)}
          {cell(t('lift_total'), x.total, true)}
        </View>
      </Card>
    </Pressable>
  );
}
