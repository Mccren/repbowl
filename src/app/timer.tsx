import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Text, Vibration, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BackHeader } from '../components/BackHeader';
import { Btn, Card, Chip, Muted, Screen, Stepper } from '../components/ui';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { TimerCfg, TimerMode } from '../lib/types';
import { fmtClock, uid } from '../lib/util';
import { playCue, unlockAudio } from '../lib/sound';

const READY = 5; // seconds of "get ready" before round 1
type Seg = { kind: 'ready' | 'work' | 'rest'; dur: number; round: number };

const PRESETS: Record<TimerMode, { label: string; cfg: TimerCfg }[]> = {
  rounds: [
    { label: '3:00 / 1:00 × 5', cfg: { rounds: 5, workSec: 180, restSec: 60 } },
    { label: '5:00 / 1:00 × 3', cfg: { rounds: 3, workSec: 300, restSec: 60 } },
    { label: '2:00 / 1:00 × 6', cfg: { rounds: 6, workSec: 120, restSec: 60 } },
  ],
  interval: [
    { label: '40 / 20 × 8', cfg: { rounds: 8, workSec: 40, restSec: 20 } },
    { label: 'Tabata 20 / 10 × 8', cfg: { rounds: 8, workSec: 20, restSec: 10 } },
    { label: '30 / 30 × 10', cfg: { rounds: 10, workSec: 30, restSec: 30 } },
  ],
};

export default function Timer() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode: TimerMode = params.mode === 'interval' ? 'interval' : 'rounds';
  const { t, settings, setSettings, logSession } = useStore();
  const cfg = settings.timers[mode];
  const soundOn = settings.timerSound !== false;
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const setCfg = (patch: Partial<TimerCfg>) => setSettings({ timers: { ...settings.timers, [mode]: { ...cfg, ...patch } } });

  const segs = useMemo<Seg[]>(() => {
    const out: Seg[] = [{ kind: 'ready', dur: READY, round: 0 }];
    for (let r = 1; r <= cfg.rounds; r++) {
      out.push({ kind: 'work', dur: cfg.workSec, round: r });
      if (r < cfg.rounds && cfg.restSec > 0) out.push({ kind: 'rest', dur: cfg.restSec, round: r });
    }
    return out;
  }, [cfg.rounds, cfg.workSec, cfg.restSec]);
  const total = segs.reduce((a, x) => a + x.dur, 0);

  // Time is derived from timestamps, not counted per tick, so it stays accurate if the UI stalls.
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [acc, setAcc] = useState(0); // ms accumulated before the current run
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const startedWall = useRef(0);
  const lastSeg = useRef(-1);
  const savedRef = useRef(false);
  const warnedSeg = useRef(-1);

  useEffect(() => {
    if (status !== 'running') return;
    const iv = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(iv);
  }, [status]);

  const elapsed = (status === 'running' ? acc + (now - startedAt) : acc) / 1000;
  let idx = 0, into = elapsed;
  while (idx < segs.length - 1 && into >= segs[idx].dur) { into -= segs[idx].dur; idx++; }
  const finished = elapsed >= total;
  const seg = segs[Math.min(idx, segs.length - 1)];
  const left = finished ? 0 : Math.ceil(seg.dur - into);

  useEffect(() => {
    if (status !== 'running') return;
    if (finished) {
      setStatus('done');
      setAcc(total * 1000);
      if (Platform.OS !== 'web') Vibration.vibrate([0, 500, 200, 500, 200, 800]);
      playCue(mode === 'rounds' ? 'roundEnd' : 'interval', soundRef.current);
      if (!savedRef.current) {
        savedRef.current = true;
        const nm = `${mode === 'rounds' ? '🥊' : '⏱'} ${cfg.rounds} × ${fmtClock(cfg.workSec)} / ${fmtClock(cfg.restSec)}`;
        logSession({
          id: uid(), planId: `timer:${mode}`, planName: nm, startedAt: startedWall.current || Date.now() - total * 1000, finishedAt: Date.now(),
          sets: Array.from({ length: cfg.rounds }, (_, i) => ({ exerciseId: `round-${i + 1}`, exerciseName: `R${i + 1}`, setIndex: i, reps: cfg.workSec, weight: 0, doneAt: Date.now() })),
        });
      }
    } else if (lastSeg.current !== idx) {
      if (lastSeg.current !== -1) {
        if (Platform.OS !== 'web') Vibration.vibrate(seg.kind === 'work' ? 700 : 350);
        // Combat: bell at the start of a round, double bell when a round ends. Intervals: a beep at every change.
        if (mode === 'rounds') playCue(seg.kind === 'work' ? 'roundStart' : 'roundEnd', soundRef.current);
        else playCue('interval', soundRef.current);
      }
      lastSeg.current = idx;
    }
  }, [idx, finished, status]);

  // 10-second warning before a round / interval / rest ends (only for phases longer than 10 s).
  useEffect(() => {
    if (status !== 'running' || finished || seg.kind === 'ready') return;
    if (seg.dur > 10 && left === 10 && warnedSeg.current !== idx) {
      warnedSeg.current = idx;
      playCue('warn10', soundRef.current);
    }
  }, [idx, left, status, finished]);

  const start = () => { unlockAudio(); if (!startedWall.current) startedWall.current = Date.now(); setStartedAt(Date.now()); setNow(Date.now()); setStatus('running'); };
  const pause = () => { setAcc(acc + (Date.now() - startedAt)); setStatus('paused'); };
  const reset = () => { setStatus('idle'); setAcc(0); lastSeg.current = -1; savedRef.current = false; warnedSeg.current = -1; startedWall.current = 0; };

  const idle = status === 'idle';
  const isWork = !finished && seg.kind === 'work';
  const bg = status === 'done' ? C.brand : idle || seg.kind === 'ready' ? C.ink : isWork ? '#b91c1c' : '#0369a1';
  const phase = status === 'done' ? t('tm_done') : idle ? '' : seg.kind === 'ready' ? t('tm_ready') : seg.kind === 'work' ? (mode === 'rounds' ? t('tm_fight') : t('tm_work_phase')) : t('tm_rest_phase');
  const segLen = seg.dur || 1;

  return (
    <Screen>
      <BackHeader title={mode === 'rounds' ? t('timer_rounds_title') : t('timer_interval_title')} />
      <Card style={{ backgroundColor: bg, alignItems: 'center', paddingVertical: 28 }}>
        <Text style={{ color: '#ffffffcc', fontWeight: '800', fontSize: 16, letterSpacing: 1 }}>
          {idle ? t('tm_total', { t: fmtClock(total - READY) }) : phase}
        </Text>
        <Text style={{ color: '#fff', fontSize: 72, fontWeight: '800', marginVertical: 6 }}>
          {idle ? fmtClock(cfg.workSec) : status === 'done' ? '0:00' : fmtClock(left)}
        </Text>
        <Text style={{ color: '#ffffffcc', fontWeight: '700' }}>
          {t(mode === 'interval' ? 'tm_round_iv' : 'tm_round', { n: idle ? 1 : Math.max(1, status === 'done' ? cfg.rounds : seg.round || 1), N: cfg.rounds })}
        </Text>
        <View style={{ height: 8, alignSelf: 'stretch', backgroundColor: '#ffffff33', borderRadius: 99, marginTop: 14, overflow: 'hidden' }}>
          <View style={{ height: '100%', width: `${idle ? 0 : status === 'done' ? 100 : (into / segLen) * 100}%`, backgroundColor: '#fff' }} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        {status === 'running' ? <Btn style={{ flex: 1 }} title={t('tm_pause')} onPress={pause} /> : null}
        {status === 'idle' || status === 'paused' ? <Btn style={{ flex: 1 }} title={status === 'paused' ? t('tm_resume') : t('tm_start')} onPress={start} /> : null}
        {status !== 'idle' ? <Btn style={{ flex: 1 }} kind="ghost" title={t('tm_reset')} onPress={reset} /> : null}
        {status === 'done' ? <Btn style={{ flex: 1 }} kind="soft" title={t('back')} onPress={() => router.back()} /> : null}
      </View>

      {idle ? (
        <Card style={{ gap: 14 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
            <Stepper label={t(mode === 'interval' ? 'tm_rounds_iv' : 'tm_rounds')} value={cfg.rounds} min={1} onChange={(v) => setCfg({ rounds: Math.min(30, v) })} />
            <Stepper label={t('tm_work')} value={cfg.workSec} min={5} step={mode === 'rounds' ? 30 : 5} onChange={(v) => setCfg({ workSec: v })} />
            <Stepper label={t('tm_rest')} value={cfg.restSec} min={0} step={mode === 'rounds' ? 15 : 5} onChange={(v) => setCfg({ restSec: v })} />
          </View>
          <View style={{ gap: 8 }}>
            <Text style={{ color: C.muted, fontSize: 12.5 }}>{t('tm_presets')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {PRESETS[mode].map((p) => (
                <Chip key={p.label} label={p.label} on={p.cfg.rounds === cfg.rounds && p.cfg.workSec === cfg.workSec && p.cfg.restSec === cfg.restSec} onPress={() => setCfg(p.cfg)} />
              ))}
            </View>
          </View>
          <Muted style={{ fontSize: 12 }}>{mode === 'rounds' ? t('tm_hint_rounds') : t('tm_hint_interval')}</Muted>
        </Card>
      ) : null}
    </Screen>
  );
}
