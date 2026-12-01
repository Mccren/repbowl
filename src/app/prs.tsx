import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BackHeader } from '../components/BackHeader';
import { PrSummary } from '../components/PrSummary';
import { Btn, Card, Chip, Field, H2, Muted, Screen } from '../components/ui';
import { bestKg } from '../lib/lifting';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { LiftKey } from '../lib/types';
import { num, uid } from '../lib/util';

export default function Prs() {
  const { t, settings, setSettings, lang } = useStore();
  const [lift, setLift] = useState<LiftKey>('snatch');
  const [kg, setKg] = useState('');
  const [flash, setFlash] = useState('');
  const key = (k: LiftKey) => (k === 'snatch' ? t('lift_snatch') : t('lift_cj'));

  const save = () => {
    const v = num(kg);
    if (v <= 0) return;
    const wasBest = v > bestKg(settings.prs[lift]);
    setSettings({ prs: { ...settings.prs, [lift]: [...settings.prs[lift], { id: uid(), kg: v, at: Date.now() }] } });
    setKg('');
    setFlash(wasBest ? `${t('pr_new')} ${key(lift)} ${v} kg` : `${t('logged')} ${key(lift)} ${v} kg`);
  };
  const history = (['snatch', 'cj'] as LiftKey[])
    .flatMap((k) => settings.prs[k].map((p) => ({ ...p, k })))
    .sort((a, b) => b.at - a.at);
  const remove = (k: LiftKey, id: string) => setSettings({ prs: { ...settings.prs, [k]: settings.prs[k].filter((p) => p.id !== id) } });
  const best = { snatch: bestKg(settings.prs.snatch), cj: bestKg(settings.prs.cj) };

  return (
    <Screen>
      <BackHeader title={t('prs_title')} />
      <Muted>{t('prs_sub')}</Muted>
      <PrSummary title={false} />
      {best.snatch === 0 || best.cj === 0 ? <Muted style={{ fontSize: 12 }}>{t('pr_need_both')}</Muted> : null}
      <Card style={{ gap: 12 }}>
        <H2>{t('pr_add')}</H2>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label={t('lift_snatch')} on={lift === 'snatch'} onPress={() => setLift('snatch')} />
          <Chip label={t('lift_cj')} on={lift === 'cj'} onPress={() => setLift('cj')} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <Field style={{ flex: 1 }} numeric label={t('pr_kg')} value={kg} onChangeText={setKg} placeholder="80" />
          <Btn small title={t('pr_save')} disabled={num(kg) <= 0} onPress={save} />
        </View>
        {flash ? <Text style={{ color: C.brand, fontWeight: '800' }}>{flash}</Text> : null}
      </Card>
      <Card>
        <H2>{t('pr_history')}</H2>
        {history.length === 0 ? <Muted style={{ marginTop: 8 }}>{t('pr_none')}</Muted> : history.map((p) => (
          <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8 }}>
            <Text style={{ flex: 1, color: C.ink, fontWeight: '600' }}>
              {key(p.k)} {p.kg === best[p.k] ? '🥇' : ''}
              <Text style={{ color: C.muted, fontWeight: '400' }}>  {new Date(p.at).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-NZ', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
            </Text>
            <Text style={{ fontWeight: '800', color: C.ink }}>{p.kg} kg</Text>
            <Pressable onPress={() => remove(p.k, p.id)} hitSlop={8} style={{ backgroundColor: C.chip, borderRadius: 9, width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
              <Text>✕</Text>
            </Pressable>
          </View>
        ))}
      </Card>
      <Muted style={{ fontSize: 12 }}>{t('pr_note')}</Muted>
    </Screen>
  );
}
