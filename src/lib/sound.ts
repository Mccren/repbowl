// Lightweight timer cues synthesized with the Web Audio API (no audio files).
// Works in browsers and the Electron desktop build. On native phones there is no Web Audio,
// so every call is a silent no-op (the timers still vibrate there).

export type Cue = 'roundStart' | 'warn10' | 'roundEnd' | 'interval' | 'restDone';

let ctx: any = null;
let enabled = true;

export function setSoundEnabled(on: boolean) {
  enabled = on;
}

function getCtx(): any | null {
  try {
    const g: any = globalThis as any;
    if (typeof g.window === 'undefined' || typeof g.document === 'undefined') return null;
    const AC = g.AudioContext || g.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

/** Call from a user tap (Start / completing a set) so browsers allow audio afterwards. */
export function unlockAudio() {
  if (enabled) getCtx();
}

function tone(c: any, at: number, freq: number, dur: number, vol: number, type = 'sine', partials: [number, number][] = [[1, 1]]) {
  for (const [mul, amp] of partials) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq * mul, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * amp), at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(at);
    o.stop(at + dur + 0.05);
  }
}

// Boxing-style bell: slightly inharmonic partials with a long ring.
const BELL: [number, number][] = [[1, 1], [2.0, 0.6], [2.74, 0.42], [3.76, 0.28], [5.4, 0.18], [6.8, 0.08]];
const bell = (c: any, at: number, vol = 0.32) => tone(c, at, 830, 1.3, vol, 'sine', BELL);

export function playCue(cue: Cue, on: boolean = enabled) {
  if (!on) return;
  const c = getCtx();
  if (!c) return;
  try {
    const t = c.currentTime + 0.02;
    switch (cue) {
      case 'roundStart':
        bell(c, t);
        break;
      case 'roundEnd':
        bell(c, t);
        bell(c, t + 0.45);
        break;
      case 'warn10':
        tone(c, t, 1000, 0.12, 0.18, 'square', [[1, 1], [2, 0.2]]);
        tone(c, t + 0.2, 1000, 0.12, 0.18, 'square', [[1, 1], [2, 0.2]]);
        break;
      case 'interval':
        tone(c, t, 880, 0.22, 0.25, 'triangle', [[1, 1], [3, 0.15]]);
        break;
      case 'restDone':
        tone(c, t, 660, 0.35, 0.25);
        tone(c, t + 0.18, 990, 0.6, 0.25);
        break;
    }
  } catch {
    /* audio unavailable: stay silent */
  }
}
