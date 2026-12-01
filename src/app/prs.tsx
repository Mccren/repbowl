import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '../components/BackHeader';
import { PrSummary } from '../components/PrSummary';
import { Btn, Card, Chip, Field, H2, Muted, Screen } from '../components/ui';
import { bestKg, e1rm, prE1rm, totals } from '../lib/lifting';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { LiftKey, PL_LIFTS, WL_LIFTS } from '../lib/types';
import { num, uid } from '../lib/util';

export default function Prs() {
  const params = useLocalSearchParams<{ group?: string }>();
  const { t, settings, setSettings, lang } = useStore();
  const [group, setGroup] = useState<'wl' | 'pl'>(params.group === 'pl' ? 'pl' : 'wl');
  const lifts = group === 'wl' ? WL_LIFTS : PL_LIFTS;
  const [lift, setLift] = useState<LiftKey>(lifts[0]);
  const [kg, setKg] = useState('');
  const [reps, setReps] = useState('1');
  const [flash, setFlash] = useState('');
  const label = (k: LiftKey) => t(`lift_${k}`);
  const active = lifts.includes(lift) ? lift : lifts[0];
  const repsN = group === 'pl' ? Math.max(1, Math.round(num(reps, 1))) : 1;
  const preview = num(kg) > 0 ? e1rm(num(kg), repsN) : 0;

  const switchGroup = (g: 'wl' | 'pl') => {
    setGroup(g);
    setLift(g === 'wl' ? WL_LIFTS[0] : PL_LIFTS[0]);
    setFlash('');
  };
  const save = () => {
    const v = num(kg);
    if (v <= 0) return;
    const wasBest = e1rm(v, repsN) > bestKg(settings.prs[active]);
    setSettings({ prs: { ...settings.prs, [active]: [...settings.prs[active], { id: uid(), kg: v, reps: repsN, at: Date.now() }] } });
    setKg('');
    setFlash(`${wasBest ? t('pr_new') : t('logged')} ${label(active)} ${v} kg${repsN > 1 ? ` × ${repsN}` : ''}`);
  };
  const history = lifts
    .flatMap((k) => settings.prs[k].map((p) => ({ ...p, k })))
    .sort((a, b) => b.at - a.at);
  const remove = (k: LiftKey, id: string) => setSettings({ prs: { ...settings.prs, [k]: settings.prs[k].filter((p) => p.id !== id) } });
  const x = totals(settings.prs);

  return (
    <Screen>
      <BackHeader title={t('prs_title')} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label={`🏋️ ${t('pr_group_pl')}`} on={group === 'pl'} onPress={() => switchGroup('pl')} />
        <Chip label={`🥇 ${t('pr_group_wl')}`} on={group === 'wl'} onPress={() => switchGroup('wl')} />
      </View>
      <Muted>{t('prs_sub')}</Muted>
      <PrSummary group={group} title={false} />
      {group === 'wl' && x.total === 0 ? <Muted style={{ fontSize: 12 }}>{t('pr_need_both')}</Muted> : null}
      {group === 'pl' && x.plTotal === 0 ? <Muted style={{ fontSize: 12 }}>{t('pr_need_three')}</Muted> : null}
      <Card style={{ gap: 12 }}>
        <H2>{t('pr_add')}</H2>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {lifts.map((k) => <Chip key={`chip-${k}`} label={`${label(k)} `} on={active === k} onPress={() => setLift(k)} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
          <Field style={{ flex: 1 }} numeric label={t('pr_kg')} value={kg} onChangeText={setKg} placeholder="80" />
          {group === 'pl' ? <Field style={{ width: 80 }} numeric label={t('pr_reps')} value={reps} onChangeText={setReps} placeholder="1" /> : null}
          <Btn small title={t('pr_save')} disabled={num(kg) <= 0} onPress={save} />
        </View>
        {group === 'pl' && preview > 0 ? <Muted>{t('pr_e1rm', { n: preview })}</Muted> : null}
        {flash ? <Text style={{ color: C.brand, fontWeight: '800' }}>{flash}</Text> : null}
      </Card>
      <Card>
        <H2>{t('pr_history')}</H2>
        {history.length === 0 ? <Muted style={{ marginTop: 8 }}>{t('pr_none')}</Muted> : history.map((p) => (
          <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8 }}>
            <Text style={{ flex: 1, color: C.ink, fontWeight: '600' }}>
              {label(p.k)} {prE1rm(p) === bestKg(settings.prs[p.k]) ? '🥇' : ''}
              <Text style={{ color: C.muted, fontWeight: '400' }}>  {new Date(p.at).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-NZ', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
            </Text>
            <Text style={{ fontWeight: '800', color: C.ink }}>
              {p.kg} kg{(p.reps ?? 1) > 1 ? ` × ${p.reps}` : ''}
              {(p.reps ?? 1) > 1 ? <Text style={{ color: C.muted, fontWeight: '600' }}> → e1RM {prE1rm(p)}</Text> : null}
            </Text>
            <Pressable onPress={() => remove(p.k, p.id)} hitSlop={8} style={{ backgroundColor: C.chip, borderRadius: 9, width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
              <Text>✕</Text>
            </Pressable>
          </View>
        ))}
      </Card>
      {group === 'pl' ? <Muted style={{ fontSize: 12 }}>{t('pr_e1rm_note')}</Muted> : null}
      <Muted style={{ fontSize: 12 }}>{t('pr_note')}</Muted>
    </Screen>
  );
}
