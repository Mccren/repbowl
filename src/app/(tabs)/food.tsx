import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Bar, Btn, Card, Chip, H2, Header, MacroBoxes, Muted, Screen, s } from '../../components/ui';
import { useStore } from '../../lib/store';
import { dayTotals } from '../../lib/selectors';
import { C } from '../../lib/theme';
import { Meal, MEALS } from '../../lib/types';
import { defaultMeal } from '../../lib/util';

export default function Food() {
  const { t, logs, settings, dishes, addLog, removeLog } = useStore();
  const d = dayTotals(logs);
  const goal = settings.kcalGoal;
  const [meal, setMeal] = useState<Meal>(defaultMeal());
  const [flash, setFlash] = useState('');

  const Action = ({ icon, label, onPress, disabled }: { icon: string; label: string; onPress?: () => void; disabled?: boolean }) => (
    <Pressable onPress={disabled ? undefined : onPress} style={[s.card, { flex: 1, alignItems: 'center', paddingVertical: 18, opacity: disabled ? 0.45 : 1 }]}>
      <Text style={{ fontSize: 22 }}>{icon}</Text>
      <Text style={{ fontWeight: '800', color: C.ink, marginTop: 6, textAlign: 'center', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );

  return (
    <Screen>
      <Header title={t('food')} />
      <Card>
        <Muted>{t('today_kcal')}</Muted>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 36, fontWeight: '800', color: C.ink }}>{Math.round(d.kcal)}<Text style={{ fontSize: 15, color: C.muted, fontWeight: '500' }}> / {goal} kcal</Text></Text>
          <Text style={{ color: C.brand, fontWeight: '800' }}>{goal - d.kcal >= 0 ? t('remaining', { n: Math.round(goal - d.kcal) }) : t('over', { n: Math.round(d.kcal - goal) })}</Text>
        </View>
        <Bar ratio={d.kcal / goal} color={d.kcal > goal ? C.warn : C.brand2} />
        <MacroBoxes p={d.protein} c={d.carbs} f={d.fat} />
      </Card>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Action icon="▦" label={t('scan')} onPress={() => router.push({ pathname: '/scan', params: { meal } })} />
        <Action icon="✍️" label={t('manual')} onPress={() => router.push({ pathname: '/dish', params: { mode: 'log', meal } })} />
        <Action icon="📷" label={settings.aiEnabled ? `${t('ai_photo')} · Pro` : `${t('ai_photo')} · OFF`} disabled={!settings.aiEnabled} onPress={() => router.push('/pro')} />
      </View>

      <Card>
        <H2>{t('today')}</H2>
        {MEALS.map((m) => {
          const items = d.today.filter((l) => l.meal === m);
          return (
            <View key={m} style={{ marginTop: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '800', color: C.ink }}>{t(m)}</Text>
                <Muted>{Math.round(items.reduce((a, l) => a + l.kcal, 0))} kcal</Muted>
              </View>
              {items.length === 0 ? <Muted>—</Muted> : items.map((l) => (
                <View key={l.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 8 }}>
                  <Text>{l.emoji}</Text>
                  <Text style={{ flex: 1, color: C.ink }}>{l.name}</Text>
                  <Text style={{ color: C.muted }}>{Math.round(l.kcal)}</Text>
                  <Pressable onPress={() => removeLog(l.id)} hitSlop={8} style={{ backgroundColor: C.chip, borderRadius: 9, width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: C.ink }}>✕</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          );
        })}
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H2>{t('my_dishes')}</H2>
          <Btn small kind="soft" title={t('new_dish')} onPress={() => router.push({ pathname: '/dish', params: { mode: 'new', meal } })} />
        </View>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <Muted>{t('log_to')} →</Muted>
          {MEALS.map((m) => <Chip key={m} label={t(m)} on={meal === m} onPress={() => setMeal(m)} />)}
        </View>
        {flash ? <Text style={{ color: C.brand, fontWeight: '700', marginTop: 8 }}>{flash}</Text> : null}
        {dishes.map((x) => (
          <View key={x.id} style={[s.row, { gap: 10 }]}>
            <Text style={{ fontSize: 20 }}>{x.emoji}</Text>
            <Pressable style={{ flex: 1 }} onPress={() => router.push({ pathname: '/dish', params: { mode: 'edit', id: x.id } })}>
              <Text style={s.rowLabel}>{x.name}</Text>
              <Muted style={{ fontSize: 12 }}>{x.serving} · {Math.round(x.kcal)} kcal · P{Math.round(x.protein)} C{Math.round(x.carbs)} F{Math.round(x.fat)}</Muted>
            </Pressable>
            <Btn small title="＋" onPress={() => {
              addLog({ meal, name: x.name, emoji: x.emoji, kcal: x.kcal, protein: x.protein, carbs: x.carbs, fat: x.fat, dishId: x.id });
              setFlash(`${t('logged')} ${x.name} → ${t(meal)}`);
            }} />
          </View>
        ))}
        <Muted style={{ fontSize: 12, marginTop: 10 }}>{t('estimate_note')}</Muted>
      </Card>
    </Screen>
  );
}
