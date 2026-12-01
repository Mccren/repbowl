import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { BackHeader } from '../../components/BackHeader';
import { Btn, Card, Chip, ConfirmBtn, Field, H2, Muted, Screen, Stepper, s } from '../../components/ui';
import { fromLibrary, libraryFor } from '../../lib/seed';
import { needsMax, refMax, weightFor } from '../../lib/lifting';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { CATEGORIES, CATEGORY_ICON, Category, Exercise, Plan, PctRef } from '../../lib/types';
import { uid } from '../../lib/util';
import { checkEmbeddable, parseYouTubeId, watchUrl } from '../../lib/youtube';

export default function PlanEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, plans, upsertPlan, exName, lang } = useStore();
  const plan = plans.find((p) => p.id === id);
  const [custom, setCustom] = useState('');
  const [libCat, setLibCat] = useState<Category | null>(null);
  if (!plan) return <Screen><BackHeader title="" /><Muted>404</Muted></Screen>;

  const cat: Category = libCat ?? plan.category ?? 'bodybuilding';
  const save = (patch: Partial<Plan>) => upsertPlan({ ...plan, ...patch });
  const setEx = (exId: string, patch: Partial<Exercise>) => save({ exercises: plan.exercises.map((e) => (e.id === exId ? { ...e, ...patch } : e)) });
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= plan.exercises.length) return;
    const ex = [...plan.exercises];
    [ex[i], ex[j]] = [ex[j], ex[i]];
    save({ exercises: ex });
  };

  return (
    <Screen>
      <BackHeader title={t('edit_plan')} />
      <Card>
        <Field label={t('plan_name')} value={lang === 'en' && plan.nameEn ? plan.nameEn : plan.name}
          onChangeText={(v) => save(lang === 'en' && plan.nameEn ? { nameEn: v } : { name: v })} />
      </Card>
      <Card>
        <Text style={s.small}>{t('category')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {CATEGORIES.map((c) => <Chip key={c} label={`${CATEGORY_ICON[c]} ${t(`cat_${c}`)}`} on={(plan.category ?? 'bodybuilding') === c} onPress={() => { save({ category: c }); setLibCat(null); }} />)}
        </View>
        {plan.category === 'weightlifting' || plan.category === 'powerlifting' ? <Muted style={{ fontSize: 12, marginTop: 8 }}>{t('wl_note_plans')}</Muted> : null}
      </Card>
      <H2>{t('exercises')}</H2>
      {plan.exercises.map((e, i) => (
        <ExerciseEditor key={e.id} e={e} name={exName(e)} onChange={(p) => setEx(e.id, p)}
          onUp={() => move(i, -1)} onDown={() => move(i, 1)} onDelete={() => save({ exercises: plan.exercises.filter((x) => x.id !== e.id) })} />
      ))}
      <Card>
        <Text style={s.rowLabel}>{t('add_exercise')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
          {CATEGORIES.map((c) => <Chip key={c} label={`${CATEGORY_ICON[c]} ${t(`cat_${c}`)}`} on={cat === c} onPress={() => setLibCat(c)} />)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {libraryFor(cat).map((l) => (
            <Chip key={l.name} label={`${l.icon} ${exName(l)}`} onPress={() => save({ exercises: [...plan.exercises, fromLibrary(l)] })} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, alignItems: 'flex-end' }}>
          <Field style={{ flex: 1 }} label={t('custom_name')} value={custom} onChangeText={setCustom} />
          <Btn small kind="soft" title={t('custom_exercise')} disabled={!custom.trim()} onPress={() => {
            save({ exercises: [...plan.exercises, { id: uid(), name: custom.trim(), icon: CATEGORY_ICON[cat], category: cat, sets: 3, reps: 10, weight: 0, restSec: 60, unit: 'reps' }] });
            setCustom('');
          }} />
        </View>
      </Card>
    </Screen>
  );
}

function ExerciseEditor({ e, name, onChange, onUp, onDown, onDelete }: { e: Exercise; name: string; onChange: (p: Partial<Exercise>) => void; onUp: () => void; onDown: () => void; onDelete: () => void }) {
  const { t, settings } = useStore();
  const prs = settings.prs;
  const refs: PctRef[] = e.category === 'powerlifting' ? ['squat', 'bench', 'deadlift', 'own'] : ['snatch', 'cj', 'own'];
  const [link, setLink] = useState('');
  const [msg, setMsg] = useState('');
  const applyLink = async () => {
    const vid = parseYouTubeId(link);
    if (!vid) return setMsg(t('video_bad'));
    onChange({ videoId: vid });
    setLink('');
    const r = await checkEmbeddable(vid);
    setMsg(r === 'blocked' ? t('video_blocked') : r === 'ok' ? t('video_ok') : '');
  };
  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={[s.rowLabel, { flex: 1, fontSize: 16 }]}>{e.icon} {name}</Text>
        <Btn small kind="ghost" title="↑" onPress={onUp} />
        <Btn small kind="ghost" title="↓" onPress={onDown} />
        <ConfirmBtn title="✕" confirmTitle={t('confirm_delete')} onConfirm={onDelete} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
        <Chip label={t('unit_reps')} on={e.unit === 'reps'} onPress={() => onChange({ unit: 'reps' })} />
        <Chip label={t('unit_sec')} on={e.unit === 'sec'} onPress={() => onChange({ unit: 'sec' })} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 12 }}>
        <Stepper label={t('sets')} value={e.sets} min={1} onChange={(v) => onChange({ sets: v })} />
        <Stepper label={e.unit === 'sec' ? t('seconds') : t('reps')} value={e.reps} min={1} step={e.unit === 'sec' ? 5 : 1} onChange={(v) => onChange({ reps: v })} />
        {!e.pct ? <Stepper label={t('weight')} value={e.weight} step={2.5} onChange={(v) => onChange({ weight: v })} /> : null}
        <Stepper label={t('rest')} value={e.restSec} step={15} onChange={(v) => onChange({ restSec: v })} />
      </View>
      {e.pct || e.category === 'weightlifting' || e.category === 'powerlifting' ? (
        <View style={{ marginTop: 12, gap: 8 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            <Stepper label={t('pct_1rm')} value={e.pct ?? 0} step={5} onChange={(v) => onChange(v > 0 ? { pct: Math.min(120, v), pctOf: e.pctOf ?? refs[0] } : { pct: undefined, pctOf: undefined })} />
            {e.pct && e.pctOf === 'own' ? <Stepper label={t('own_1rm')} value={e.max1rm ?? 0} step={2.5} onChange={(v) => onChange({ max1rm: v })} /> : null}
          </View>
          {e.pct ? (
            <>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <Text style={s.small}>{t('pct_of')}</Text>
                {refs.map((r) => <Chip key={r} label={t(`ref_${r}`)} on={e.pctOf === r} onPress={() => onChange({ pctOf: r })} />)}
              </View>
              <Text style={{ fontWeight: '800', color: needsMax(e, prs) ? C.warn : C.brand }}>
                {needsMax(e, prs) ? t('need_max') : `${e.pct}% × ${refMax(e, prs)} kg ${t('calc_weight', { n: weightFor(e, prs) })}`}
              </Text>
            </>
          ) : null}
        </View>
      ) : null}
      <View style={{ marginTop: 12, gap: 6 }}>
        <Text style={s.small}>{t('video_link')}{e.videoId ? ' · ' : ''}{e.videoId ? (
          <Text style={{ color: C.brand }} onPress={() => Linking.openURL(watchUrl(e.videoId!))}>youtu.be/{e.videoId}</Text>
        ) : null}</Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Field style={{ flex: 1 }} value={link} onChangeText={setLink} placeholder={t('video_ph')} />
          <Btn small kind="soft" title={t('done')} disabled={!link.trim()} onPress={applyLink} />
        </View>
        {msg ? <Muted>{msg}</Muted> : null}
      </View>
    </Card>
  );
}
