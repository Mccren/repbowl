
import { Text, View } from 'react-native';
import { Bar, Card, H2, MacroBoxes } from './ui';
import { useStore } from '../lib/store';
import { dayTotals } from '../lib/selectors';
import { C } from '../lib/theme';

export function KcalCard() {
  const { t, logs, settings } = useStore();
  const d = dayTotals(logs);
  const goal = settings.kcalGoal;
  const left = goal - d.kcal;
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <H2>{t('today_kcal')}</H2>
        <View style={{ backgroundColor: C.brandSoft, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ color: C.brand, fontWeight: '800' }}>{Math.round((d.kcal / goal) * 100)}%</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 10, justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 36, fontWeight: '800', color: C.ink }}>{Math.round(d.kcal)}<Text style={{ fontSize: 15, color: C.muted, fontWeight: '500' }}> / {goal} kcal</Text></Text>
        <Text style={{ color: left < 0 ? C.warn : C.muted }}>{left >= 0 ? t('remaining', { n: Math.round(left) }) : t('over', { n: Math.round(-left) })}</Text>
      </View>
      <Bar ratio={d.kcal / goal} color={d.kcal > goal ? C.warn : C.brand2} />
      <MacroBoxes p={d.protein} c={d.carbs} f={d.fat} />
    </Card>
  );
}

