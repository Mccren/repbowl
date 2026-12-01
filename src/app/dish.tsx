import { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BackHeader } from '../components/BackHeader';
import { Btn, Card, Chip, ConfirmBtn, Field, Muted, Screen } from '../components/ui';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Meal, MEALS } from '../lib/types';
import { num, round, uid } from '../lib/util';

type P = { mode?: 'new' | 'log' | 'edit'; id?: string; meal?: Meal; name?: string; kcal?: string; protein?: string; carbs?: string; fat?: string; serving?: string; barcode?: string; emoji?: string };

export default function DishScreen() {
  const p = useLocalSearchParams<P>();
  const { t, dishes, upsertDish, removeDish, addLog } = useStore();
  const existing = p.id ? dishes.find((d) => d.id === p.id) : undefined;
  const mode = p.mode ?? 'new';
  const [f, setF] = useState({
    name: existing?.name ?? p.name ?? '',
    serving: existing?.serving ?? p.serving ?? '',
    kcal: String(existing?.kcal ?? p.kcal ?? ''),
    protein: String(existing?.protein ?? p.protein ?? ''),
    carbs: String(existing?.carbs ?? p.carbs ?? ''),
    fat: String(existing?.fat ?? p.fat ?? ''),
    emoji: existing?.emoji ?? p.emoji ?? '🍽️',
  });
  const [meal, setMeal] = useState<Meal>((p.meal as Meal) ?? 'lunch');
  const [err, setErr] = useState('');
  const set = (k: keyof typeof f) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const vals = () => ({ kcal: round(num(f.kcal)), protein: round(num(f.protein), 1), carbs: round(num(f.carbs), 1), fat: round(num(f.fat), 1) });

  const go = (saveDish: boolean, log: boolean) => {
    if (!f.name.trim()) return setErr(t('name_required'));
    const v = vals();
    const id = existing?.id ?? uid();
    if (saveDish) upsertDish({ id, name: f.name.trim(), serving: f.serving.trim(), emoji: f.emoji || '🍽️', barcode: existing?.barcode ?? p.barcode, ...v });
    if (log) addLog({ meal, name: f.name.trim(), emoji: f.emoji || '🍽️', ...v, dishId: saveDish ? id : undefined });
    router.back();
  };

  const title = mode === 'log' ? t('manual') : mode === 'edit' ? t('edit') : t('new_dish').replace(/^[+＋]\s*/, '');
  return (
    <Screen>
      <BackHeader title={title} />
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field style={{ width: 70 }} label={t('emoji')} value={f.emoji} onChangeText={set('emoji')} />
          <Field style={{ flex: 1 }} label={t('dish_name')} value={f.name} onChangeText={set('name')} placeholder="番茄炒蛋 / Tomato & egg" />
        </View>
        <Field label={t('serving')} value={f.serving} onChangeText={set('serving')} placeholder="1 碗 / bowl" />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field style={{ flex: 1 }} numeric label={t('kcal')} value={f.kcal} onChangeText={set('kcal')} />
          <Field style={{ flex: 1 }} numeric label={t('protein_g')} value={f.protein} onChangeText={set('protein')} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Field style={{ flex: 1 }} numeric label={t('carbs_g')} value={f.carbs} onChangeText={set('carbs')} />
          <Field style={{ flex: 1 }} numeric label={t('fat_g')} value={f.fat} onChangeText={set('fat')} />
        </View>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <Muted>{t('log_to')} →</Muted>
          {MEALS.map((m) => <Chip key={m} label={t(m)} on={meal === m} onPress={() => setMeal(m)} />)}
        </View>
        {err ? <Text style={{ color: C.red }}>{err}</Text> : null}
        <View style={{ gap: 8 }}>
          {mode === 'log' ? (
            <>
              <Btn title={t('log_now')} onPress={() => go(false, true)} />
              <Btn kind="soft" title={t('save_and_log')} onPress={() => go(true, true)} />
            </>
          ) : (
            <>
              <Btn title={t('save_dish')} onPress={() => go(true, false)} />
              <Btn kind="soft" title={t('save_and_log')} onPress={() => go(true, true)} />
            </>
          )}
          {existing ? <ConfirmBtn small={false} title={t('delete')} confirmTitle={t('confirm_delete')} onConfirm={() => { removeDish(existing.id); router.back(); }} /> : null}
        </View>
        <Muted style={{ fontSize: 12 }}>{t('estimate_note')}</Muted>
      </Card>
    </Screen>
  );
}
