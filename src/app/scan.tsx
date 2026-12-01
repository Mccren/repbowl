import { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BackHeader } from '../components/BackHeader';
import { BarcodeCamera } from '../components/BarcodeCamera';
import { Btn, Card, Chip, Field, H2, MacroBoxes, Muted, Screen } from '../components/ui';
import { lookupBarcode, OffProduct } from '../lib/off';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Meal, MEALS } from '../lib/types';
import { num, round, uid } from '../lib/util';

export default function Scan() {
  const params = useLocalSearchParams<{ meal?: Meal }>();
  const { t, addLog, upsertDish } = useStore();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [prod, setProd] = useState<OffProduct | null>(null);
  const [msg, setMsg] = useState('');
  const [grams, setGrams] = useState('100');
  const [meal, setMeal] = useState<Meal>(params.meal ?? 'snack');

  const lookup = async (c: string) => {
    setCode(c);
    setBusy(true);
    setMsg('');
    setProd(null);
    try {
      const p = await lookupBarcode(c);
      if (!p) setMsg(t('not_found'));
      else {
        setProd(p);
        setGrams(String(p.servingG ?? 100));
      }
    } catch {
      setMsg(t('not_found'));
    } finally {
      setBusy(false);
    }
  };

  const g = num(grams, 100);
  const k = g / 100;
  const v = prod ? { kcal: round(prod.per100.kcal * k), protein: round(prod.per100.protein * k, 1), carbs: round(prod.per100.carbs * k, 1), fat: round(prod.per100.fat * k, 1) } : null;

  return (
    <Screen>
      <BackHeader title={t('scan_title')} />
      <BarcodeCamera onCode={lookup} />
      <Card>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <Field style={{ flex: 1 }} numeric label={t('barcode')} value={code} onChangeText={setCode} placeholder="9300000000000" />
          <Btn small title={busy ? t('looking') : t('lookup')} disabled={busy || code.length < 6} onPress={() => lookup(code)} />
        </View>
        {msg ? (
          <View style={{ marginTop: 10, gap: 8 }}>
            <Text style={{ color: C.warn }}>{msg}</Text>
            <Btn small kind="soft" title={t('manual')} onPress={() => router.replace({ pathname: '/dish', params: { mode: 'log', meal } })} />
          </View>
        ) : null}
      </Card>
      {prod && v ? (
        <Card>
          <H2>{prod.name}</H2>
          <Muted>{[prod.brand, prod.barcode].filter(Boolean).join(' · ')}</Muted>
          <Muted style={{ marginTop: 6 }}>{t('per100')}: {Math.round(prod.per100.kcal)} kcal · P{prod.per100.protein} C{prod.per100.carbs} F{prod.per100.fat}</Muted>
          <Field style={{ marginTop: 10 }} numeric label={t('grams')} value={grams} onChangeText={setGrams} />
          <Text style={{ fontSize: 28, fontWeight: '800', color: C.ink, marginTop: 10 }}>{v.kcal} kcal</Text>
          <MacroBoxes p={v.protein} c={v.carbs} f={v.fat} />
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 12 }}>
            <Muted>{t('log_to')} →</Muted>
            {MEALS.map((m) => <Chip key={m} label={t(m)} on={meal === m} onPress={() => setMeal(m)} />)}
          </View>
          <View style={{ gap: 8, marginTop: 12 }}>
            <Btn title={t('log_now')} onPress={() => { addLog({ meal, name: prod.name, emoji: '🏷️', ...v }); router.back(); }} />
            <Btn kind="soft" title={t('save_and_log')} onPress={() => {
              const id = uid();
              upsertDish({ id, name: prod.name, emoji: '🏷️', serving: `${g} g`, barcode: prod.barcode, ...v });
              addLog({ meal, name: prod.name, emoji: '🏷️', ...v, dishId: id });
              router.back();
            }} />
          </View>
          <Muted style={{ fontSize: 12, marginTop: 10 }}>{t('off_credit')} · {t('estimate_note')}</Muted>
        </Card>
      ) : null}
    </Screen>
  );
}
