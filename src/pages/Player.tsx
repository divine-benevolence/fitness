import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Figure } from '../components/Figure';
import { Icon } from '../components/Icon';
import { Poster } from '../components/Poster';
import { Emoji, Ring, Seg } from '../components/ui';
import { repSeconds, CATEGORY_LABEL } from '../data/exercises';
import { resolveWorkout } from '../data/programs';
import { AMBIENTS, audio, buzz, cue, keepAwake, speak, startAmbient, type Ambient } from '../lib/audio';
import { clock as fmtClock, minutes } from '../lib/format';
import { go } from '../lib/router';
import { buildSteps, kcal, SECTION_LABEL, type Step, type Workout } from '../lib/workout';
import { SQUAT_IDS } from '../lib/tens';
import { logDay, workouts } from '../state/data';
import { patch, useSettings } from '../state/settings';

export default function Player({ id }: { id: string }) {
  const custom = workouts.use();
  const w = useMemo(() => resolveWorkout(id, custom), [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!w || ![...w.warmup, ...w.main, ...w.cooldown].length) {
    return (
      <div className="page narrow center-page">
        <Emoji name="seedling" size={90} />
        <h1 className="display">That session isn’t here.</h1>
        <p className="lede">It may have been deleted, or the link is from another device.</p>
        <a className="btn primary" href="#move">Choose a session</a>
      </div>
    );
  }
  return <Session w={w} />;
}

const MUSIC_LINKS = [
  { name: 'Spotify', url: 'https://open.spotify.com/search/workout' },
  { name: 'Apple Music', url: 'https://music.apple.com/search?term=workout' },
  { name: 'YouTube Music', url: 'https://music.youtube.com/search?q=workout+mix' },
];

const FEEL = ['😌', '🙂', '😤', '🥵'];

function Session({ w }: { w: Workout }) {
  const s = useSettings();
  const steps = useMemo(() => buildSteps(w, s.countIn), [w]); // eslint-disable-line react-hooks/exhaustive-deps
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [askExit, setAskExit] = useState(false);
  const [tempo, setTempo] = useState(1);
  const [mirror, setMirror] = useState(false);
  const [ambient, setAmbient] = useState<Ambient>('off');
  const [panel, setPanel] = useState<'none' | 'music' | 'list'>('none');
  const [caption, setCaption] = useState('');
  const [, force] = useState(0);
  const [feel, setFeel] = useState<number | null>(null);

  // timing — kept in refs so the 3D clock can read it every frame without re-rendering
  const t = useRef({ base: 0, resumed: 0, worked: 0, strength: 0, squats: 0, lastWhole: -1, said: new Set<string>() });
  const playingRef = useRef(false);
  const elapsed = useCallback(() => {
    const r = t.current;
    return r.base + (playingRef.current ? (performance.now() - r.resumed) / 1000 : 0);
  }, []);

  const step = steps[idx];
  const kg = s.profile.weight ?? 65;
  const durOf = useCallback((st: Step) => (st.kind === 'work' && st.mode === 'reps' ? (st.reps * repSeconds(st.ex)) / tempo : st.seconds), [tempo]);
  const dur = durOf(step);
  const total = useMemo(() => steps.reduce((a, st) => a + st.seconds, 0), [steps]);
  const startsAt = useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    for (const st of steps) {
      out.push(acc);
      acc += st.seconds;
    }
    return out;
  }, [steps]);

  const say = useCallback((key: string, text: string, voice = true) => {
    if (t.current.said.has(key)) return;
    t.current.said.add(key);
    setCaption(text);
    if (voice) speak(text);
  }, []);

  // ---------- step entry: announce ----------
  useEffect(() => {
    if (!started) return;
    const st = steps[idx];
    const k = `enter-${idx}`;
    const next = steps.slice(idx + 1).find((x) => x.kind === 'work');
    if (st.kind === 'ready') say(k, `Get ready. First up: ${st.ex.name}.`);
    else if (st.kind === 'work') {
      cue.go();
      buzz([60, 40, 120]);
      const amount = st.mode === 'reps' ? `${st.reps} reps` : `${Math.round(st.seconds)} seconds`;
      const side = st.side ? (st.side === 'left' ? ' First side.' : ' Other side.') : '';
      say(k, `${st.ex.name}. ${amount}.${side}`);
    } else if (st.kind === 'switch') {
      cue.rest();
      say(k, 'Switch sides.');
    } else if (st.kind === 'rest') {
      cue.rest();
      buzz(200);
      say(k, next ? `${st.title === 'Rest' ? 'Rest' : st.title}. Next up: ${next.ex.name}.` : 'Rest.');
    }
  }, [idx, started]); // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = useCallback(
    (i: number, offset = 0) => {
      const n = Math.max(0, Math.min(steps.length - 1, i));
      t.current.base = offset;
      t.current.resumed = performance.now();
      t.current.lastWhole = -1;
      for (const k of [...t.current.said]) if (k.endsWith(`-${n}`) && offset === 0) t.current.said.delete(k);
      setWaiting(false);
      setIdx(n);
    },
    [steps.length],
  );

  const result = useRef({ logged: false, kcal: 0 });
  const finish = useCallback(() => {
    if (result.current.logged) return;
    playingRef.current = false;
    setPlaying(false);
    setFinished(true);
    cue.done();
    speak('Session complete. Beautiful work.');
    const secs = Math.round(t.current.worked);
    // calories follow the work actually done, so skipping ahead doesn't claim the whole session
    const planned = steps.reduce((a, x) => a + (x.kind === 'work' ? x.seconds : 0), 0) || 1;
    const burned = Math.round(kcal(steps, kg) * Math.min(1, secs / planned));
    result.current = { logged: true, kcal: burned };
    if (secs >= 20) logDay((d) => ({ ...d, workouts: [...d.workouts, { id: w.id, name: w.name, seconds: secs, kcal: burned, at: new Date().toISOString(), strength: Math.round(t.current.strength), squats: Math.round(t.current.squats) }] }));
  }, [w, steps, kg]);

  const next = useCallback(() => {
    if (idx >= steps.length - 1) finish();
    else goTo(idx + 1);
  }, [idx, steps.length, goTo, finish]);
  const prev = useCallback(() => {
    if (elapsed() > 3 || idx === 0) goTo(idx);
    else goTo(idx - 1);
  }, [idx, goTo, elapsed]);

  const setPlay = useCallback(
    (p: boolean) => {
      const r = t.current;
      if (p === playingRef.current) return;
      if (p) r.resumed = performance.now();
      else r.base += (performance.now() - r.resumed) / 1000;
      playingRef.current = p;
      setPlaying(p);
    },
    [],
  );

  // ---------- the frame loop ----------
  useEffect(() => {
    if (!started || finished) return;
    let raf = 0;
    let lastNow = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      if (playingRef.current && step.kind === 'work') {
        const dt = (now - lastNow) / 1000;
        t.current.worked += dt;
        if (step.ex.category === 'strength' || step.ex.category === 'core') t.current.strength += dt;
        if (SQUAT_IDS.includes(step.ex.id)) t.current.squats += (dt * tempo) / repSeconds(step.ex);
      }
      lastNow = now;
      const el = elapsed();
      const left = dur - el;
      const whole = Math.ceil(left);
      if (playingRef.current && whole !== t.current.lastWhole) {
        t.current.lastWhole = whole;
        const timed = step.kind !== 'work' || step.mode === 'time';
        if (timed && whole <= 3 && whole >= 1 && dur >= 5) {
          cue.tick();
          buzz(30);
        }
        if (step.kind === 'work' && step.mode === 'time' && dur >= 30 && Math.abs(el - dur / 2) < 0.6) say(`half-${idx}`, 'Halfway there.');
        if (step.kind === 'work' && dur >= 16 && el > 4 && step.ex.cues.length) {
          const ci = Math.floor((el - 4) / 9) % step.ex.cues.length;
          say(`cue-${idx}-${ci}`, step.ex.cues[ci], ci === 0);
        }
      }
      if (playingRef.current && el >= dur) {
        if (step.kind === 'work' && step.mode === 'reps' && !s.autoAdvance) {
          if (!waiting) setWaiting(true);
        } else next();
      }
      force((x) => (x + 1) % 1e6);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [started, finished, step, dur, idx, next, elapsed, say, s.autoAdvance, waiting, tempo]);

  // ---------- environment: wake lock, ambient, keys ----------
  useEffect(() => {
    keepAwake(playing);
    return () => {
      keepAwake(false);
    };
  }, [playing]);
  useEffect(() => {
    if (!playing || ambient === 'off') return;
    return startAmbient(ambient, 0.35);
  }, [playing, ambient]);
  useEffect(() => () => speechSynthesis?.cancel(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,select,textarea')) return;
      if (askExit) {
        if (e.key === 'Escape') keepGoing();
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (!started) begin();
        else setPlay(!playingRef.current);
      } else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key.toLowerCase() === 'm') setMirror((m) => !m);
      else if (e.key === 'Escape') exit();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const begin = () => {
    audio();
    setStarted(true);
    goTo(0);
    setPlay(true);
  };
  const exit = (force = false) => {
    setPlay(false);
    speechSynthesis?.cancel();
    if (!force && started && !finished && elapsed() + startsAt[idx] > 60) {
      setAskExit(true);
      return;
    }
    history.length > 1 ? history.back() : go('move');
  };
  const keepGoing = () => {
    setAskExit(false);
    setPlay(true);
  };

  const el = Math.min(elapsed(), dur);
  const left = Math.max(0, dur - el);
  const overall = startsAt[idx] + (step.kind === 'work' && step.mode === 'reps' ? (el / dur) * step.seconds : el);
  const isWork = step.kind === 'work';
  const repDur = repSeconds(step.ex) / tempo;
  const repNow = isWork && step.mode === 'reps' ? Math.min(step.reps, Math.floor(el / repDur) + (waiting ? 0 : 1)) : 0;
  const preview = !isWork; // during rest / ready / switch the coach previews what's next
  const nextWork = steps.slice(idx + 1).find((x) => x.kind === 'work');
  const showEx = step.kind === 'rest' && nextWork ? nextWork.ex : step.ex;
  const sideMirror = (isWork || step.kind === 'switch') && step.side === 'right';
  const mirrored = sideMirror !== mirror;
  const flashing = s.flash !== 'off' && playing && left <= s.flashFrom && left > 0 && (step.kind !== 'work' || step.mode === 'time') && dur >= 5;
  const progress = isWork && step.mode === 'reps' ? el / dur : 1 - left / dur;
  const figureClock = useCallback(() => elapsed(), [elapsed]);

  const sectionSteps = steps.filter((x) => x.kind === 'work' && x.section === step.section);
  const sectionIdx = sectionSteps.indexOf(step);
  const ringSize = typeof window !== 'undefined' && window.innerWidth < 700 ? 132 : 196;

  return (
    <div className={`player kind-${step.kind} sec-${step.section} ${flashing ? `flash-${s.flash}` : ''}`}>
      <div className="pl-stage">
        <Figure anim={showEx.anim} highlight={showEx.primary} secondary={showEx.secondary} clock={figureClock} tempo={preview ? 0.7 * tempo : tempo} mirrored={mirrored} interactive smooth restartKey={idx} intensity={isWork ? 1 : 0.55} label={`Coach demonstrating ${showEx.name}`} />
      </div>
      {flashing && <div key={Math.ceil(left)} className={`flash flash-${s.flash}`} aria-hidden="true" />}

      <div className="pl-top">
        <button className="icon-btn" onClick={() => exit()} aria-label="End session">
          <Icon name="close" />
        </button>
        <div className="pl-title">
          <span className="eyebrow">
            {w.emoji} {w.name}
          </span>
          <span className={`pl-chapter sec-${step.section}`}>
            {SECTION_LABEL[step.section]}
            {step.section === 'main' && step.rounds > 1 && ` · Round ${step.round}/${step.rounds}`}
            {sectionIdx >= 0 && ` · ${sectionIdx + 1}/${sectionSteps.length}`}
          </span>
        </div>
        <div className="spacer" />
        <button className={`icon-btn ${s.voice ? 'on' : ''}`} onClick={() => patch({ voice: !s.voice })} aria-label="Voice coach" title="Voice coach">
          <Icon name="voice" />
        </button>
        <button className={`icon-btn ${s.beeps ? 'on' : ''}`} onClick={() => patch({ beeps: !s.beeps })} aria-label="Beeps" title="Beeps">
          <Icon name={s.beeps ? 'sound' : 'mute'} />
        </button>
        <button className={`icon-btn ${mirror ? 'on' : ''}`} onClick={() => setMirror((m) => !m)} aria-label="Mirror the coach" title="Mirror (M)">
          <Icon name="mirror" />
        </button>
        <button className={`icon-btn ${panel === 'music' ? 'on' : ''}`} onClick={() => setPanel(panel === 'music' ? 'none' : 'music')} aria-label="Music" title="Music & sound">
          <Icon name="music" />
        </button>
        <button className="icon-btn hide-sm" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())} aria-label="Full screen" title="Full screen">
          <Icon name="fullscreen" />
        </button>
      </div>

      {panel === 'music' && (
        <div className="pl-pop card pad">
          <p className="label">Built-in sound bed</p>
          <div className="stack">
            {AMBIENTS.map((a) => (
              <button key={a.id} className={`pl-amb ${ambient === a.id ? 'on' : ''}`} onClick={() => setAmbient(a.id)}>
                <b>{a.name}</b>
                <small>{a.note}</small>
              </button>
            ))}
          </div>
          <p className="label" style={{ marginTop: 16 }}>
            Your own music
          </p>
          <p className="small muted">Play from your music app in another tab or on your phone — the coach’s voice and beeps play over it.</p>
          <div className="row">
            {MUSIC_LINKS.map((m) => (
              <a key={m.name} className="chip" href={m.url} target="_blank" rel="noopener noreferrer">
                {m.name} <Icon name="external" size={12} />
              </a>
            ))}
          </div>
        </div>
      )}

      <aside className="pl-side">
        <div className="pl-now">
          <p className="pl-kicker">
            {step.kind === 'ready' && 'Get ready'}
            {step.kind === 'rest' && (step.title === 'Rest' ? 'Rest · next up' : step.title)}
            {step.kind === 'switch' && 'Switch sides'}
            {isWork && (
              <>
                {CATEGORY_LABEL[step.ex.category]}
                {step.sets > 1 && ` · Set ${step.set}/${step.sets}`}
                {step.side && ` · ${step.side === 'left' ? 'First side' : 'Other side'}`}
              </>
            )}
          </p>
          <h1 className="pl-name">{showEx.name}</h1>
          <div className="pl-ring-wrap">
            <Ring value={progress} size={ringSize} stroke={ringSize > 150 ? 12 : 9} color={isWork ? 'var(--accent)' : 'var(--accent2)'} className={flashing && s.flash === 'ring' ? 'pulse' : ''}>
              {isWork && step.mode === 'reps' ? (
                <div className="pl-count">
                  <span className="num big">{repNow}</span>
                  <span className="num of">/ {step.reps}</span>
                  <small>reps</small>
                </div>
              ) : (
                <div className="pl-count">
                  <span className="num big">{left >= 60 ? fmtClock(left) : Math.ceil(left)}</span>
                  <small>{isWork ? 'seconds' : 'until go'}</small>
                </div>
              )}
            </Ring>
          </div>
          {waiting && (
            <button className="btn primary big pl-done" onClick={next}>
              <Icon name="check" /> Done — next
            </button>
          )}
          {isWork && step.mode === 'reps' && (
            <Seg small label="Tempo" value={tempo} onChange={setTempo} options={[{ value: 0.75, label: 'Slower' }, { value: 1, label: 'Coach pace' }, { value: 1.25, label: 'Faster' }]} />
          )}
          {!isWork && nextWork && <p className="pl-summary muted">{nextWork.ex.summary}</p>}
        </div>
        <UpNext steps={steps} idx={idx} />
      </aside>

      <div className="pl-caption" aria-live="polite">
        {caption && <span key={caption}>{caption}</span>}
      </div>

      <div className="pl-bottom">
        <div className="pl-controls">
          <button className="icon-btn" onClick={prev} aria-label="Previous">
            <Icon name="prev" />
          </button>
          <button className="icon-btn big" onClick={() => (started ? setPlay(!playing) : begin())} aria-label={playing ? 'Pause' : 'Play'}>
            <Icon name={playing ? 'pause' : 'play'} size={30} />
          </button>
          <button className="icon-btn" onClick={next} aria-label="Next">
            <Icon name="next" />
          </button>
        </div>
        <Timeline steps={steps} startsAt={startsAt} total={total} overall={overall} onSeek={(i, off) => goTo(i, off)} />
        <div className="pl-times num">
          <span>{fmtClock(overall)}</span>
          <span className="muted">−{fmtClock(total - overall)}</span>
        </div>
      </div>

      {!started && (
        <div className="pl-overlay">
          <div className="pl-start card pad reveal">
            <p className="eyebrow">
              Follow along · {minutes(total)} · ~{kcal(steps, kg)} kcal
            </p>
            <h1 className="display">{w.name}</h1>
            {w.blurb && <p className="lede">{w.blurb}</p>}
            <div className="pl-start-strip">
              {[...w.warmup.slice(0, 1), ...w.main.slice(0, 5), ...w.cooldown.slice(-1)].map((it, i) => {
                const ex = steps.find((x) => x.ex.id === it.ex)?.ex;
                return ex ? <Poster key={i} ex={ex} size={180} /> : null;
              })}
            </div>
            <div className="row" style={{ marginTop: 18 }}>
              <button className="btn primary big" onClick={begin} autoFocus>
                <Icon name="play" /> Start session
              </button>
              <label className="chip">
                <input type="checkbox" checked={s.voice} onChange={(e) => patch({ voice: e.target.checked })} /> Voice coach
              </label>
              <label className="chip">
                <input type="checkbox" checked={s.beeps} onChange={(e) => patch({ beeps: e.target.checked })} /> Beeps
              </label>
              <select className="chip" value={ambient} onChange={(e) => setAmbient(e.target.value as Ambient)} aria-label="Sound bed">
                {AMBIENTS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id === 'off' ? 'No sound bed' : `Sound: ${a.name}`}
                  </option>
                ))}
              </select>
            </div>
            <p className="small muted" style={{ marginTop: 14 }}>
              Space = play/pause · ← → = skip · M = mirror. The coach paces every rep — move with it. Stop if anything hurts.
            </p>
          </div>
        </div>
      )}

      {askExit && (
        <div className="pl-overlay" role="dialog" aria-modal="true" aria-labelledby="pl-ask">
          <div className="pl-start card pad reveal center pl-ask">
            <p className="eyebrow">Paused</p>
            <h2 className="h2" id="pl-ask">
              End this session?
            </h2>
            <p className="muted">Sessions are saved to your Garden when you finish. You can also skip ahead to the cool-down.</p>
            <div className="row center-row">
              <button className="btn primary" onClick={keepGoing} autoFocus>
                <Icon name="play" size={16} /> Keep going
              </button>
              <button
                className="btn"
                onClick={() => {
                  const cd = steps.findIndex((x) => x.section === 'cooldown');
                  setAskExit(false);
                  if (cd > idx) goTo(cd);
                  setPlay(true);
                }}
              >
                Skip to cool-down
              </button>
              <button className="btn ghost" onClick={() => exit(true)}>
                End session
              </button>
            </div>
          </div>
        </div>
      )}

      {finished && (
        <div className="pl-overlay">
          <div className="pl-start card pad reveal center">
            <div className="bloom" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} style={{ transform: `rotate(${i * 45}deg)` }} />
              ))}
              <Emoji name="blossom" size={72} />
            </div>
            <p className="eyebrow">Session complete</p>
            <h1 className="display">
              Beautifully <em>done.</em>
            </h1>
            <div className="pl-stats">
              <div>
                <span className="num">{t.current.worked < 60 ? "<1" : Math.round(t.current.worked / 60)}</span>
                <small>active min</small>
              </div>
              <div>
                <span className="num">{result.current.kcal}</span>
                <small>kcal (est.)</small>
              </div>
              <div>
                <span className="num">{new Set(steps.filter((x) => x.kind === 'work').map((x) => x.ex.id)).size}</span>
                <small>moves</small>
              </div>
            </div>
            <p className="muted">How did it feel?</p>
            <div className="row center-row">
              {FEEL.map((f, i) => (
                <button key={f} className={`feel ${feel === i ? 'on' : ''}`} onClick={() => setFeel(i)} aria-label={['Easy', 'Good', 'Hard', 'Very hard'][i]}>
                  {f}
                </button>
              ))}
            </div>
            <p className="small muted">{t.current.worked >= 20 ? "Saved to your Garden. Your flower grew a petal." : "Skipped through, so nothing was logged. Press Again to follow along."}</p>
            <div className="row center-row" style={{ marginTop: 12 }}>
              <a className="btn primary" href="#garden">
                See your Garden
              </a>
              <button className="btn" onClick={() => { setFinished(false); t.current.worked = t.current.strength = t.current.squats = 0; result.current = { logged: false, kcal: 0 }; t.current.said.clear(); goTo(0); setPlay(true); }}>
                <Icon name="restart" /> Again
              </button>
              <a className="btn ghost" href="#move">
                Back to Move
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UpNext({ steps, idx }: { steps: Step[]; idx: number }) {
  const seen: Step[] = [];
  // during a rest or get-ready the next move is already the headline, so the list starts after it
  const skipFirst = steps[idx]?.kind !== 'work';
  for (let i = idx + 1; i < steps.length && seen.length < 3 + (skipFirst ? 1 : 0); i++) {
    const st = steps[i];
    if (st.kind === 'work' && !seen.some((u) => u.ex.id === st.ex.id && u.side !== st.side && u.set === st.set)) seen.push(st);
  }
  const upcoming = skipFirst ? seen.slice(1) : seen;
  if (!upcoming.length) return null;
  return (
    <div className="pl-next">
      <p className="label">Up next</p>
      {upcoming.map((st, i) => (
        <div key={i} className="pl-next-item">
          <Poster ex={st.ex} size={120} />
          <div>
            <b>{st.ex.name}</b>
            <small className="muted">
              {st.mode === 'reps' ? `${st.reps} reps` : `${Math.round(st.seconds)} s`}
              {st.ex.sides ? ' · each side' : ''} · {SECTION_LABEL[st.section]}
            </small>
          </div>
        </div>
      ))}
    </div>
  );
}

function Timeline({ steps, startsAt, total, overall, onSeek }: { steps: Step[]; startsAt: number[]; total: number; overall: number; onSeek: (i: number, offset: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const seek = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    const target = ((clientX - r.left) / r.width) * total;
    let i = steps.length - 1;
    while (i > 0 && startsAt[i] > target) i--;
    onSeek(i, Math.max(0, Math.min(steps[i].seconds - 0.5, target - startsAt[i])));
  };
  return (
    <div
      ref={ref}
      className="timeline"
      role="slider"
      tabIndex={0}
      aria-label="Session timeline"
      aria-valuemin={0}
      aria-valuemax={Math.round(total)}
      aria-valuenow={Math.round(overall)}
      onPointerDown={(e) => seek(e.clientX)}
    >
      {steps.map((st, i) => (
        <i key={i} className={`seg-${st.kind} sec-${st.section}`} style={{ width: `${(st.seconds / total) * 100}%` }} title={st.kind === 'work' ? st.ex.name : st.title} />
      ))}
      <b className="timeline-head" style={{ left: `${(overall / total) * 100}%` }} />
      <span className="timeline-fill" style={{ width: `${(overall / total) * 100}%` }} />
    </div>
  );
}
