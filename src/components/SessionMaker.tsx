import { useEffect, useMemo, useState } from 'react';
import { EX_BY_ID } from '../data/exercises';
import { FOCUS_PRESETS, SECTION_LABEL, summary, timedSession, type Section } from '../lib/workout';
import { minutes } from '../lib/format';
import { useSettings } from '../state/settings';
import { Figure } from './Figure';
import { Icon } from './Icon';
import { Poster } from './Poster';
import { Seg } from './ui';

/**
 * Pick a focus, a length and a level → a complete follow-along class, previewed by the 3D coach
 * cycling through its moves like a trailer.
 */
export function SessionMaker({ initialFocus = 'full', compact = false }: { initialFocus?: string; compact?: boolean }) {
  const s = useSettings();
  const [focus, setFocus] = useState(initialFocus);
  const [mins, setMins] = useState(20);
  const [level, setLevel] = useState<1 | 2 | 3>(2);
  const w = useMemo(() => timedSession(focus, mins, level), [focus, mins, level]);
  const sum = useMemo(() => summary(w, s.profile.weight), [w, s.profile.weight]);
  const reel = useMemo(() => [...w.main.map((i) => EX_BY_ID[i.ex])], [w]);
  const [k, setK] = useState(0);
  useEffect(() => {
    setK(0);
    const id = setInterval(() => setK((x) => x + 1), 4200);
    return () => clearInterval(id);
  }, [reel]);
  const ex = reel[k % reel.length];

  const sections: [Section, typeof w.warmup][] = [
    ['warmup', w.warmup],
    ['main', w.main],
    ['cooldown', w.cooldown],
  ];

  return (
    <section className={`maker card ${compact ? 'compact' : ''}`}>
      <div className="maker-controls">
        <p className="eyebrow">Follow-along session</p>
        <h2 className="h2">
          Press play. <em>Move with the coach.</em>
        </h2>
        <p className="muted small">The 3D coach performs every rep and every interval in real time — warm-up to cool-down — with voice cues, timers and a beep before each change.</p>
        <div className="maker-focus" role="radiogroup" aria-label="Focus">
          {FOCUS_PRESETS.map((f) => (
            <button key={f.id} role="radio" aria-checked={focus === f.id} className={`chip ${focus === f.id ? 'on' : ''}`} onClick={() => setFocus(f.id)}>
              <span aria-hidden="true">{f.emoji}</span> {f.name}
            </button>
          ))}
        </div>
        <div className="row maker-row">
          <Seg label="Length" value={mins} onChange={setMins} options={[10, 20, 30].map((m) => ({ value: m, label: `${m} min` }))} />
          <Seg label="Level" value={level} onChange={(v) => setLevel(v as 1 | 2 | 3)} options={[{ value: 1, label: 'Gentle' }, { value: 2, label: 'Steady' }, { value: 3, label: 'Intense' }]} />
        </div>
        <div className="maker-meta">
          <div>
            <span className="num">{minutes(sum.seconds)}</span>
            <small>total</small>
          </div>
          <div>
            <span className="num">{w.rounds}×{w.main.length}</span>
            <small>rounds × moves</small>
          </div>
          <div>
            <span className="num">~{sum.kcal}</span>
            <small>kcal</small>
          </div>
        </div>
        <div className="row">
          <a className="btn primary big" href={`#play-${w.id}`}>
            <Icon name="play" /> Start {mins}-min session
          </a>
          <a className="btn ghost" href={`#builder?from=${w.id}`}>
            <Icon name="edit" size={16} /> Customise
          </a>
        </div>
      </div>
      <div className="maker-stage">
        <Figure anim={ex.anim} highlight={ex.primary} secondary={ex.secondary} smooth tempo={1} label={`Preview: ${ex.name}`} />
        <div className="maker-now">
          <span className="tag accent">Preview</span> <b>{ex.name}</b>
        </div>
      </div>
      {!compact && (
        <div className="maker-list">
          {sections.map(([sec, items]) => (
            <div key={sec} className="maker-sec">
              <p className="label">
                {SECTION_LABEL[sec]}
                {sec === 'main' && w.rounds > 1 ? ` · ${w.rounds} rounds` : ''}
              </p>
              <div className="maker-strip">
                {items.map((it, i) => {
                  const e = EX_BY_ID[it.ex];
                  return (
                    <a key={i} href={`#ex-${e.id}`} className={`maker-item ${sec === 'main' && e === ex ? 'now' : ''}`}>
                      <Poster ex={e} size={150} />
                      <span>{e.name}</span>
                      <small className="muted">
                        {it.mode === 'reps' ? `${it.reps} reps` : `${it.seconds} s`}
                        {e.sides ? ' /side' : ''}
                      </small>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
