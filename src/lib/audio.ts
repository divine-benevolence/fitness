import { settings } from '../state/settings';

/** All sound is synthesised with Web Audio — no audio files to download, nothing to license. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;

export function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return { ctx, out: master! };
}

export function tone(freq: number, dur = 0.12, opts: { type?: OscillatorType; gain?: number; delay?: number; glide?: number } = {}) {
  const { ctx, out } = audio();
  const t = ctx.currentTime + (opts.delay ?? 0);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = opts.type ?? 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (opts.glide) o.frequency.exponentialRampToValueAtTime(opts.glide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.25, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const cue = {
  tick() {
    if (settings.get().beeps) tone(880, 0.09, { type: 'triangle', gain: 0.22 });
  },
  go() {
    if (!settings.get().beeps) return;
    tone(660, 0.1, { type: 'triangle', gain: 0.25 });
    tone(1320, 0.32, { type: 'triangle', gain: 0.25, delay: 0.1 });
  },
  rest() {
    if (settings.get().beeps) tone(520, 0.4, { type: 'sine', gain: 0.25, glide: 360 });
  },
  done() {
    if (!settings.get().beeps) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.18, delay: i * 0.12 }));
  },
  soft(freq = 440) {
    tone(freq, 1.2, { type: 'sine', gain: 0.1 });
  },
};

/** A struck singing bowl: inharmonic partials with long decays and a slow beat. */
export function bowl(base = 196, gain = 0.32) {
  const { ctx, out } = audio();
  const t = ctx.currentTime;
  const partials: [number, number, number][] = [
    [1, 1, 9],
    [2.71, 0.5, 6],
    [5.15, 0.28, 4],
    [8.43, 0.14, 2.6],
  ];
  for (const [ratio, amp, decay] of partials) {
    for (const detune of [-1.2, 1.2]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = base * ratio + detune;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain * amp * 0.5, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + decay + 0.1);
    }
  }
}

export type Ambient = 'off' | 'drone' | 'rain' | 'pulse' | 'waves';
export const AMBIENTS: { id: Ambient; name: string; note: string }[] = [
  { id: 'off', name: 'Silence', note: 'Use your own music app' },
  { id: 'pulse', name: 'Pulse', note: 'A soft 120 bpm beat' },
  { id: 'drone', name: 'Drone', note: 'Warm, slowly shifting chord' },
  { id: 'waves', name: 'Waves', note: 'Ocean-like swells of noise' },
  { id: 'rain', name: 'Rain', note: 'Gentle rainfall' },
];

function noiseBuffer(ctx: AudioContext, seconds = 2) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    last = (last + 0.02 * w) / 1.02; // brown-ish
    d[i] = last * 3.5;
  }
  return b;
}

/** Starts a generative ambient bed and returns a stop function. */
export function startAmbient(kind: Ambient, volume = 0.5): () => void {
  if (kind === 'off') return () => {};
  const { ctx, out } = audio();
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, ctx.currentTime);
  bus.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 1.5);
  bus.connect(out);
  const nodes: AudioScheduledSourceNode[] = [];
  let timer = 0;

  if (kind === 'drone') {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    lp.connect(bus);
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoG.gain.value = 500;
    lfo.connect(lfoG).connect(lp.frequency);
    lfo.start();
    nodes.push(lfo);
    for (const [f, type] of [[110, 'sine'], [164.81, 'triangle'], [220.5, 'sine'], [277.18, 'sine'], [329.6, 'triangle']] as [number, OscillatorType][]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = Math.random() * 8 - 4;
      g.gain.value = 0.06;
      o.connect(g).connect(lp);
      o.start();
      nodes.push(o);
    }
  } else if (kind === 'rain' || kind === 'waves') {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, 4);
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = kind === 'rain' ? 'highpass' : 'lowpass';
    f.frequency.value = kind === 'rain' ? 900 : 500;
    const g = ctx.createGain();
    g.gain.value = kind === 'rain' ? 0.5 : 0.9;
    src.connect(f).connect(g).connect(bus);
    if (kind === 'waves') {
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 0.09;
      lg.gain.value = 0.7;
      lfo.connect(lg).connect(g.gain);
      lfo.start();
      nodes.push(lfo);
    }
    src.start();
    nodes.push(src);
  } else if (kind === 'pulse') {
    let next = ctx.currentTime + 0.1;
    let beat = 0;
    const schedule = () => {
      while (next < ctx.currentTime + 0.3) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.setValueAtTime(beat % 2 ? 90 : 120, next);
        o.frequency.exponentialRampToValueAtTime(40, next + 0.18);
        g.gain.setValueAtTime(0.6, next);
        g.gain.exponentialRampToValueAtTime(0.0001, next + 0.22);
        o.connect(g).connect(bus);
        o.start(next);
        o.stop(next + 0.25);
        if (beat % 2) {
          const h = ctx.createBufferSource();
          h.buffer = noiseBuffer(ctx, 0.05);
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 6000;
          const hg = ctx.createGain();
          hg.gain.value = 0.25;
          h.connect(hp).connect(hg).connect(bus);
          h.start(next + 0.25);
        }
        next += 0.5;
        beat++;
      }
    };
    timer = window.setInterval(schedule, 60);
    schedule();
  }

  return () => {
    clearInterval(timer);
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setValueAtTime(bus.gain.value, t);
    bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          /* already stopped */
        }
      });
      bus.disconnect();
    }, 900);
  };
}

// ---------- voice ----------
export function voices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  return speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
}

export function speak(text: string, force = false) {
  const s = settings.get();
  if ((!s.voice && !force) || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = voices().find((x) => x.name === s.voiceName);
  if (v) u.voice = v;
  u.rate = 1.02;
  u.pitch = 1;
  speechSynthesis.speak(u);
}

export function buzz(pattern: number | number[]) {
  if (settings.get().haptics && 'vibrate' in navigator) navigator.vibrate(pattern);
}

// ---------- keep the screen awake during sessions ----------
let lock: { release: () => Promise<void> } | null = null;
export async function keepAwake(on: boolean) {
  try {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    if (on && !lock && nav.wakeLock) lock = await nav.wakeLock.request('screen');
    if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch {
    /* not supported or denied */
  }
}
