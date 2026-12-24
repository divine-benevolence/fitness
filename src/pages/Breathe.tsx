import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { TenCard } from '../components/Tens';
import { Emoji, ExtLink, PageHead, Seg, Toggle } from '../components/ui';
import { REFS } from '../data/refs';
import { AMBIENTS, audio, bowl, buzz, keepAwake, speak, startAmbient, tone, type Ambient } from '../lib/audio';
import { clock } from '../lib/format';
import { logDay } from '../state/data';

type Phase = { kind: 'in' | 'hold' | 'out'; secs: number; label: string };
interface Pattern {
  id: string;
  name: string;
  tag: string;
  about: string;
  phases: Phase[];
  ref?: string;
}

const PATTERNS: Pattern[] = [
  { id: 'box', name: 'Box breathing', tag: 'Focus & calm', about: 'Equal four-count sides. Used by athletes and first responders to settle nerves while staying alert.', phases: [{ kind: 'in', secs: 4, label: 'Breathe in' }, { kind: 'hold', secs: 4, label: 'Hold' }, { kind: 'out', secs: 4, label: 'Breathe out' }, { kind: 'hold', secs: 4, label: 'Hold' }] },
  { id: 'sigh', name: 'Cyclic sighing', tag: 'Fast stress relief', about: 'Two inhales through the nose (a long one, then a short top-up) and a long, slow exhale through the mouth. In a 2023 Stanford study, 5 minutes a day improved mood more than mindfulness meditation.', phases: [{ kind: 'in', secs: 2.5, label: 'Inhale' }, { kind: 'in', secs: 1, label: 'Top up' }, { kind: 'out', secs: 6, label: 'Long sigh out' }], ref: 'sigh' },
  { id: 'coherent', name: 'Coherent breathing', tag: 'Balance', about: 'About 5.5 slow breaths a minute — the pace at which heart-rate rhythms and breathing tend to sync up.', phases: [{ kind: 'in', secs: 5.5, label: 'Breathe in' }, { kind: 'out', secs: 5.5, label: 'Breathe out' }] },
  { id: '478', name: '4-7-8', tag: 'Wind down for sleep', about: 'In for 4, hold for 7, out for 8. The long exhale slows the heart. Do 4–8 rounds in bed.', phases: [{ kind: 'in', secs: 4, label: 'Breathe in' }, { kind: 'hold', secs: 7, label: 'Hold' }, { kind: 'out', secs: 8, label: 'Breathe out slowly' }] },
  { id: 'bhramari', name: 'Bhramari (humming bee)', tag: 'Quiet the mind', about: 'A yoga breath: inhale, then exhale with a steady, gentle hum like a bee. The vibration is soothing; try closing the ears with your thumbs.', phases: [{ kind: 'in', secs: 4, label: 'Breathe in' }, { kind: 'out', secs: 8, label: 'Hummm…' }] },
  { id: 'nadi', name: 'Alternate nostril', tag: 'Steady & centred', about: 'Nadi shodhana: close the right nostril, inhale left; switch, exhale right; inhale right; switch, exhale left.', phases: [{ kind: 'in', secs: 4, label: 'In · left nostril' }, { kind: 'out', secs: 4, label: 'Out · right' }, { kind: 'in', secs: 4, label: 'In · right nostril' }, { kind: 'out', secs: 4, label: 'Out · left' }] },
  { id: 'relax', name: 'Long exhale (4-6)', tag: 'Everyday reset', about: 'Simply make the out-breath longer than the in-breath. Easy to do anywhere, eyes open.', phases: [{ kind: 'in', secs: 4, label: 'Breathe in' }, { kind: 'out', secs: 6, label: 'Breathe out' }] },
];

const SCAN = [
  'Settle in. Let your eyes close or soften your gaze.',
  'Notice your breath, without changing it.',
  'Bring attention to your feet. Let them be heavy.',
  'Move up to your legs and hips. Let them soften.',
  'Notice your belly rising and falling.',
  'Let your shoulders drop away from your ears.',
  'Soften your jaw, your eyes, your forehead.',
  'If your mind wanders, gently come back to the breath.',
  'Rest in the whole body breathing.',
];

export default function Breathe({ to }: { to?: string | null }) {
  const [pat, setPat] = useState(PATTERNS[0]);
  const [mins, setMins] = useState(3);
  const [running, setRunning] = useState(false);
  const [voice, setVoice] = useState(false);
  const [chime, setChime] = useState(true);
  const [ambient, setAmbient] = useState<Ambient>('off');
  const [t, setT] = useState(0);
  const start = useRef(0);
  const lastPhase = useRef(-1);

  useEffect(() => {
    if (!to) return;
    // after the router's own scroll-to-top
    const id = setTimeout(() => document.getElementById(to)?.scrollIntoView({ block: 'center' }), 60);
    return () => clearTimeout(id);
  }, [to]);

  const cycle = pat.phases.reduce((a, p) => a + p.secs, 0);
  const total = mins * 60;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const loop = () => {
      const el = (performance.now() - start.current) / 1000;
      setT(el);
      if (el >= total) {
        setRunning(false);
        bowl(220, 0.25);
        logDay((d) => ({ ...d, breathMin: d.breathMin + mins }));
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, total, mins]);
  useEffect(() => {
    keepAwake(running);
    if (!running || ambient === 'off') return;
    return startAmbient(ambient, 0.3);
  }, [running, ambient]);

  // phase
  let into = t % cycle;
  let pi = 0;
  while (pi < pat.phases.length - 1 && into >= pat.phases[pi].secs) {
    into -= pat.phases[pi].secs;
    pi++;
  }
  const ph = pat.phases[pi];
  const k = Math.min(1, into / ph.secs);
  // orb scale: grows on inhale (a double inhale steps up), holds, shrinks on exhale
  const ease = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
  const targetOf = (i: number) => {
    const p = pat.phases[i];
    if (p.kind === 'hold') return null;
    if (p.kind === 'out') return 0.55;
    return pat.phases[i + 1]?.kind === 'in' ? 0.86 : 1;
  };
  let level = 0.55;
  for (let i = 0; i < pi; i++) level = targetOf(i) ?? level;
  const tgt = targetOf(pi);
  const scale = !running ? 0.62 : tgt === null ? level : level + (tgt - level) * ease(k);

  useEffect(() => {
    if (!running) return;
    const key = Math.floor(t / cycle) * 100 + pi;
    if (key === lastPhase.current) return;
    lastPhase.current = key;
    if (chime) tone(ph.kind === 'in' ? 528 : ph.kind === 'out' ? 396 : 440, 0.9, { gain: 0.07 });
    buzz(ph.kind === 'hold' ? 20 : 40);
    if (voice) speak(ph.label, true);
  });

  const begin = () => {
    audio();
    start.current = performance.now();
    lastPhase.current = -1;
    setT(0);
    setRunning(true);
  };

  return (
    <div className="page">
      <PageHead
        eyebrow="Breathe"
        emoji="lungs"
        title={
          <>
            Slow the breath, <em>steady the mind.</em>
          </>
        }
        lede="Pick a pattern and follow the orb. Even two or three minutes shifts the nervous system toward calm."
      />
      <div className="breathe">
        <div className={`orb-stage card ${running ? 'running' : ''}`}>
          <div className="orb-wrap" style={{ ['--s' as string]: scale }}>
            <div className="orb-petals" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} style={{ transform: `rotate(${i * 45}deg)` }} />
              ))}
            </div>
            <div className="orb" />
            <div className="orb-text">
              <span className="orb-label">{running ? ph.label : pat.name}</span>
              {running && <span className="num orb-count">{Math.ceil(ph.secs - into)}</span>}
            </div>
          </div>
          <div className="orb-foot">
            {running ? (
              <>
                <span className="num">{clock(total - t)}</span>
                <button className="btn" onClick={() => setRunning(false)}>
                  <Icon name="pause" size={16} /> Stop
                </button>
              </>
            ) : (
              <button className="btn primary big" onClick={begin}>
                <Icon name="play" /> Begin {mins} min
              </button>
            )}
          </div>
        </div>
        <div className="breathe-side">
          <div className="pattern-list">
            {PATTERNS.map((p) => (
              <button key={p.id} className={`card pattern ${pat.id === p.id ? 'on' : ''}`} onClick={() => { setPat(p); setRunning(false); }}>
                <b>{p.name}</b>
                <span className="tag">{p.tag}</span>
                <small className="muted">{p.phases.map((x) => x.secs).join(' · ')} s</small>
              </button>
            ))}
          </div>
          <div className="card pad">
            <p>{pat.about}</p>
            {pat.ref && REFS[pat.ref] && (
              <p className="small muted">
                <ExtLink href={REFS[pat.ref].url}>{REFS[pat.ref].title}</ExtLink>
              </p>
            )}
            <div className="row">
              <Seg small label="Length" value={mins} onChange={setMins} options={[1, 3, 5, 10].map((m) => ({ value: m, label: `${m} min` }))} />
            </div>
            <Toggle on={chime} onChange={setChime} label="Soft tone on each phase" />
            <Toggle on={voice} onChange={setVoice} label="Spoken cues" />
            <label className="field">
              <span>Sound bed</span>
              <select className="input" value={ambient} onChange={(e) => setAmbient(e.target.value as Ambient)}>
                {AMBIENTS.filter((a) => a.id !== 'pulse').map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
      <Meditation />
      <div className="section">
        <TenCard id="savor" linked />
      </div>
    </div>
  );
}

function Meditation() {
  const [mins, setMins] = useState(10);
  const [bell, setBell] = useState(0);
  const [guided, setGuided] = useState(true);
  const [ambient, setAmbient] = useState<Ambient>('rain');
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(mins * 60);
  const [line, setLine] = useState('');
  const end = useRef(0);

  useEffect(() => {
    if (!running) setLeft(mins * 60);
  }, [mins, running]);
  useEffect(() => {
    if (!running) return;
    keepAwake(true);
    const stopAmb = startAmbient(ambient, 0.28);
    let lastMin = -1;
    let lastLine = -1;
    const id = setInterval(() => {
      const l = Math.max(0, (end.current - performance.now()) / 1000);
      setLeft(l);
      const el = mins * 60 - l;
      if (guided) {
        const li = Math.min(SCAN.length - 1, Math.floor(el / Math.max(20, (mins * 60) / SCAN.length)));
        if (li !== lastLine) {
          lastLine = li;
          setLine(SCAN[li]);
          speak(SCAN[li], true);
        }
      }
      const m = Math.floor(el / 60);
      if (bell && m > 0 && m % bell === 0 && m !== lastMin && l > 5) {
        lastMin = m;
        bowl(330, 0.18);
      }
      if (l <= 0) {
        bowl(196, 0.35);
        setTimeout(() => bowl(196, 0.3), 2600);
        setRunning(false);
        setLine('Gently return. Notice how you feel.');
        logDay((d) => ({ ...d, breathMin: d.breathMin + mins, stillMin: (d.stillMin ?? 0) + mins }));
      }
    }, 250);
    return () => {
      clearInterval(id);
      stopAmb();
      keepAwake(false);
    };
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="section">
      <div className="card pad meditate" id="meditate">
        <div>
          <p className="eyebrow">
            <Emoji name="lotus" size={22} /> Meditation timer
          </p>
          <h2 className="h2">
            Sit. Breathe. <em>Be here.</em>
          </h2>
          <p className="muted">A struck bowl begins and ends the sit. Add interval bells, a soft sound bed, or a gentle guided body scan.</p>
          <div className="stack">
            <Seg label="Length" value={mins} onChange={setMins} options={[3, 5, 10, 15, 20, 30].map((m) => ({ value: m, label: `${m}` }))} />
            <Seg small label="Interval bell" value={bell} onChange={setBell} options={[{ value: 0, label: 'No interval bell' }, { value: 1, label: 'Every minute' }, { value: 5, label: 'Every 5 min' }]} />
            <Toggle on={guided} onChange={setGuided} label="Guided body scan" hint="Spoken prompts spread across the sit" />
            <select className="input" value={ambient} onChange={(e) => setAmbient(e.target.value as Ambient)} aria-label="Sound bed">
              {AMBIENTS.filter((a) => a.id !== 'pulse').map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id === 'off' ? 'Silence' : a.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="meditate-dial">
          <div className={`sun ${running ? 'on' : ''}`} aria-hidden="true" />
          <span className="num big">{clock(left)}</span>
          {line && <p className="meditate-line">{line}</p>}
          {running ? (
            <button className="btn" onClick={() => setRunning(false)}>
              End early
            </button>
          ) : (
            <button
              className="btn primary big"
              onClick={() => {
                audio();
                bowl(196, 0.35);
                end.current = performance.now() + mins * 60 * 1000;
                setLine('');
                setRunning(true);
              }}
            >
              <Icon name="play" /> Begin
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
