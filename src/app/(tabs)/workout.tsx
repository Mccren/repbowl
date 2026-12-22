import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, Pressable, Text, Vibration, View } from 'react-native';
import { router } from 'expo-router';
import { Btn, Card, ConfirmBtn, Field, H2, Header, Muted, Screen, s } from '../../components/ui';
import { YouTubeEmbed } from '../../components/YouTubeEmbed';
import { needsMax, weightFor } from '../../lib/lifting';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { fmtClock } from '../../lib/util';
import { playCue, unlockAudio } from '../../lib/sound';
import { checkEmbeddable, parseYouTubeId, watchUrl } from '../../lib/youtube';

export default function Workout() {
  const st = useStore();
  const { t, plans, settings, planName, startWorkout, sessions, lang } = st;
  const active = settings.active;
  const plan = active ? plans.find((p) => p.id === active.planId) : undefined;
  const [flash, setFlash] = useState('');

  if (!active || !plan) {
    return (
      <Screen>
        <Header title={t('workout')} />
        {flash ? <Card style={{ backgroundColor: C.brandSoft }}><Text style={{ color: C.brand, fontWeight: '800' }}>{flash}</Text></Card> : null}
        <H2>{t('timers')}</H2>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn style={{ flex: 1 }} kind="soft" title={t('timer_rounds')} onPress={() => router.push({ pathname: '/timer', params: { mode: 'rounds' } })} />
          <Btn style={{ flex: 1 }} kind="soft" title={t('timer_interval')} onPress={() => router.push({ pathname: '/timer', params: { mode: 'interval' } })} />
        </View>
        <H2>{t('pick_plan')}</H2>
        {plans.map((p) => (
          <Card key={p.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={s.rowLabel}>{planName(p)}</Text>
              <Muted>{t('n_ex', { n: p.exercises.length })}</Muted>
            </View>
            <Btn small title={t('start')} disabled={!p.exercises.length} onPress={() => { setFlash(''); startWorkout(p.id); }} />
          </Card>
        ))}
        <H2>{t('history')}</H2>
        {sessions.length === 0 ? <Muted>{t('no_history')}</Muted> : sessions.slice(0, 10).map((x) => (
          <Card key={x.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View>
              <Text style={s.rowLabel}>{planName(plans.find((p) => p.id === x.planId)) || x.planName}</Text>
              <Muted>{new Date(x.finishedAt).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-NZ', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</Muted>
            </View>
            <Text style={{ color: C.muted, fontWeight: '700' }}>{x.planId.startsWith('timer:') ? t(x.planId === 'timer:interval' ? 'rounds_done_iv' : 'rounds_done', { n: x.sets.length }) : t('sets_done', { n: x.sets.length })} · {fmtClock((x.finishedAt - x.startedAt) / 1000)}</Text>
          </Card>
        ))}
      </Screen>
    );
  }
  return <ActiveWorkoutView onFinished={(m) => setFlash(m)} />;
}

function ActiveWorkoutView({ onFinished }: { onFinished: (msg: string) => void }) {
  const { t, plans, settings, planName, exName, updateActive, finishWorkout, upsertPlan } = useStore();
  const a = settings.active!;
  const plan = plans.find((p) => p.id === a.planId)!;
  const ex = plan.exercises[Math.min(a.exIndex, plan.exercises.length - 1)];
  const [now, setNow] = useState(Date.now());
  const [link, setLink] = useState('');
  const [showLink, setShowLink] = useState(false);
  const [videoMsg, setVideoMsg] = useState('');

  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(iv);
  }, []);

  const restLeft = a.restEndsAt ? Math.max(0, (a.restEndsAt - now) / 1000) : 0;
  useEffect(() => {
    if (a.restEndsAt && restLeft <= 0) {
      if (Platform.OS !== 'web') Vibration.vibrate(400);
      if (Date.now() - a.restEndsAt < 3000) playCue('restDone', settings.timerSound !== false);
      updateActive((x) => ({ ...x, restEndsAt: undefined }));
    }
  }, [a.restEndsAt, restLeft <= 0]);

  // 10-second warning before a long rest ends.
  const restWarned = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (a.restEndsAt && (a.restTotal ?? 0) > 10 && Math.ceil(restLeft) === 10 && restWarned.current !== a.restEndsAt) {
      restWarned.current = a.restEndsAt;
      playCue('warn10', settings.timerSound !== false);
    }
  }, [a.restEndsAt, Math.ceil(restLeft) === 10]);

  if (!ex) return null;
  const totalSets = plan.exercises.reduce((n, e) => n + e.sets, 0);
  const doneCount = Object.keys(a.done).length;
  const elapsed = (now - a.startedAt) / 1000;
  const wKg = weightFor(ex, settings.prs);

  const toggleSet = (i: number) => {
    unlockAudio();
    const key = `${ex.id}:${i}`;
    updateActive((x) => {
      const done = { ...x.done };
      if (done[key]) {
        delete done[key];
        return { ...x, done };
      }
      done[key] = { reps: ex.reps, weight: wKg, doneAt: Date.now() };
      return { ...x, done, restEndsAt: ex.restSec ? Date.now() + ex.restSec * 1000 : undefined, restTotal: ex.restSec };
    });
  };

  const applyLink = async () => {
    const vid = parseYouTubeId(link);
    if (!vid) return setVideoMsg(t('video_bad'));
    upsertPlan({ ...plan, exercises: plan.exercises.map((e) => (e.id === ex.id ? { ...e, videoId: vid } : e)) });
    setLink('');
    setShowLink(false);
    const r = await checkEmbeddable(vid);
    setVideoMsg(r === 'blocked' ? t('video_blocked') : '');
  };

  return (
    <Screen>
      <Header title={planName(plan)} sub={`⏱ ${fmtClock(elapsed)} · ${doneCount}/${totalSets}`} />
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H2>{ex.icon} {exName(ex)}</H2>
          <Muted>{a.exIndex + 1}/{plan.exercises.length}</Muted>
        </View>
        <Muted style={{ marginTop: 2 }}>{ex.sets} × {ex.reps}{ex.unit === 'sec' ? ' s' : ''}{ex.pct ? ` · ${ex.pct}%` : ''}{wKg ? ` · ${wKg} kg` : ''} · {t('rest_n', { n: ex.restSec })}</Muted>
        <View style={{ marginTop: 12 }}>
          {ex.videoId ? <YouTubeEmbed id={ex.videoId} /> : <Muted>{t('video_none')}</Muted>}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <Btn small kind="ghost" title={t('my_video')} onPress={() => setShowLink((v) => !v)} />
          {ex.videoId ? <Btn small kind="ghost" title={t('open_youtube')} onPress={() => Linking.openURL(watchUrl(ex.videoId!))} /> : null}
        </View>
        {showLink ? (
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, alignItems: 'center' }}>
            <Field style={{ flex: 1 }} value={link} onChangeText={setLink} placeholder={t('video_ph')} />
            <Btn small kind="soft" title={t('done')} onPress={applyLink} />
          </View>
        ) : null}
        {videoMsg ? <Muted style={{ marginTop: 6 }}>{videoMsg}</Muted> : null}
      </Card>

      {needsMax(ex, settings.prs) ? (
        <Card style={{ backgroundColor: '#fff7ed' }}>
          <Text style={{ color: C.warn, fontWeight: '800' }}>{t('need_max')}</Text>
          <Btn small kind="soft" style={{ alignSelf: 'flex-start', marginTop: 8 }} title={t('set_prs')} onPress={() => router.push('/prs')} />
        </Card>
      ) : null}

      {a.restEndsAt ? (
        <Card style={{ backgroundColor: C.ink }}>
          <Text style={{ color: '#9fe3d6', fontWeight: '700' }}>{t('rest_timer')}</Text>
          <Text style={{ color: '#fff', fontSize: 44, fontWeight: '800' }}>{fmtClock(restLeft)}</Text>
          <View style={{ height: 8, backgroundColor: '#2c3b37', borderRadius: 99, marginTop: 6, overflow: 'hidden' }}>
            <View style={{ height: '100%', width: `${(restLeft / (a.restTotal || 1)) * 100}%`, backgroundColor: C.brand2 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <Btn small kind="white" title={t('add30')} onPress={() => updateActive((x) => ({ ...x, restEndsAt: (x.restEndsAt ?? Date.now()) + 30000, restTotal: (x.restTotal ?? 0) + 30 }))} />
            <Btn small kind="soft" title={t('skip')} onPress={() => updateActive((x) => ({ ...x, restEndsAt: undefined }))} />
          </View>
        </Card>
      ) : null}

      <Card>
        {Array.from({ length: ex.sets }).map((_, i) => {
          const d = a.done[`${ex.id}:${i}`];
          return (
            <Pressable key={i} onPress={() => toggleSet(i)} style={[s.row, { gap: 12 }]} accessibilityRole="checkbox" accessibilityState={{ checked: !!d }}>
              <View style={{ width: 30, height: 30, borderRadius: 9, borderWidth: 2, borderColor: d ? C.brand : C.line, backgroundColor: d ? C.brand : '#fff', alignItems: 'center', justifyContent: 'center' }}>
                {d ? <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text> : null}
              </View>
              <Text style={[s.rowLabel, { flex: 1 }]}>{t('set_n', { n: i + 1 })}</Text>
              <Text style={{ color: d ? C.brand : C.muted, fontWeight: '700' }}>{ex.reps}{ex.unit === 'sec' ? ' s' : ` ${t('reps_unit')}`}{wKg ? ` · ${wKg} kg` : ''}</Text>
            </Pressable>
          );
        })}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <Btn small kind="ghost" style={{ flex: 1 }} title={t('prev')} disabled={a.exIndex === 0} onPress={() => updateActive((x) => ({ ...x, exIndex: x.exIndex - 1 }))} />
          <Btn small kind="soft" style={{ flex: 1 }} title={t('next')} disabled={a.exIndex >= plan.exercises.length - 1} onPress={() => updateActive((x) => ({ ...x, exIndex: x.exIndex + 1 }))} />
        </View>
      </Card>
      <Btn title={t('finish')} onPress={() => { finishWorkout(true); onFinished(t('saved_workout')); }} />
      <View style={{ alignItems: 'center' }}>
        <ConfirmBtn title={t('cancel_workout')} confirmTitle={t('confirm_delete')} onConfirm={() => { finishWorkout(false); router.replace('/workout'); }} />
      </View>
    </Screen>
  );
}
