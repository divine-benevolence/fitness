import { useMemo, useState } from 'react';
import { ExerciseCard } from '../components/ExerciseCard';
import { Figure } from '../components/Figure';
import { Icon } from '../components/Icon';
import { Emoji, Level, Seg } from '../components/ui';
import { CATEGORY_LABEL, EX_BY_ID, EXERCISES, repSeconds } from '../data/exercises';
import { REFS } from '../data/refs';
import { REGION_BY_ID } from '../data/regions';
import { go } from '../lib/router';
import { autoCooldown, autoWarmup, item, type Workout } from '../lib/workout';
import { workouts } from '../state/data';
import { patch, useSettings } from '../state/settings';
import { AVATARS } from '../figure/avatars';

export default function ExerciseDetail({ id }: { id: string }) {
  const ex = EX_BY_ID[id];
  const s = useSettings();
  const [playing, setPlaying] = useState(true);
  const [tempo, setTempo] = useState(1);
  const [mirror, setMirror] = useState(false);
  const [spin, setSpin] = useState(false);
  const related = useMemo(() => (ex ? EXERCISES.filter((e) => e.id !== ex.id && e.primary.some((r) => ex.primary.includes(r))).slice(0, 6) : []), [ex]);

  if (!ex) {
    return (
      <div className="page narrow center-page">
        <Emoji name="runner" size={90} />
        <h1 className="display">Exercise not found.</h1>
        <a className="btn primary" href="#library">
          Library
        </a>
      </div>
    );
  }

  const practice = () => {
    const w: Workout = {
      id: 'quick',
      name: `${ex.name} practice`,
      blurb: `Warm up, three coached sets of ${ex.name.toLowerCase()}, then a cool-down for the same muscles.`,
      focus: ex.primary,
      warmup: autoWarmup([...ex.primary, ...ex.secondary]),
      main: [item(ex.id, { sets: 3, rest: 40 })],
      cooldown: autoCooldown(ex.primary),
      rounds: 1,
      restBetween: 30,
      restRounds: 60,
      custom: true,
    };
    workouts.set((l) => [w, ...l.filter((x) => x.id !== 'quick')]);
    go('play-quick');
  };
  const addToDraft = () => {
    workouts.set((l) => {
      const draft = l.find((x) => x.id === 'draft');
      const it = item(ex.id, { sets: ex.category === 'stretch' ? 1 : 2, rest: 30 });
      if (draft) return l.map((x) => (x.id === 'draft' ? { ...x, main: [...x.main, it] } : x));
      return [{ id: 'draft', name: 'My workout', focus: ex.primary, warmup: [], main: [it], cooldown: [], rounds: 1, restBetween: 20, restRounds: 60, custom: true }, ...l];
    });
    go('builder-draft');
  };

  return (
    <div className="page">
      <a className="back" href="#library">
        <Icon name="left" size={16} /> Library
      </a>
      <div className="ex-hero">
        <div className="ex-stage card">
          <Figure anim={ex.anim} highlight={ex.primary} secondary={ex.secondary} playing={playing} tempo={tempo} mirrored={mirror} interactive autoRotate={spin} label={`3D demonstration of ${ex.name}`} />
          <div className="ex-stage-bar">
            <button className="icon-btn" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause' : 'Play'}>
              <Icon name={playing ? 'pause' : 'play'} />
            </button>
            <Seg small label="Speed" value={tempo} onChange={setTempo} options={[0.5, 0.75, 1, 1.25].map((v) => ({ value: v, label: `${v}×` }))} />
            <button className={`icon-btn sm ${mirror ? 'on' : ''}`} onClick={() => setMirror(!mirror)} aria-label="Mirror" title="Mirror">
              <Icon name="mirror" size={16} />
            </button>
            <button className={`icon-btn sm ${spin ? 'on' : ''}`} onClick={() => setSpin(!spin)} aria-label="Turntable" title="Turntable">
              <Icon name="restart" size={16} />
            </button>
            <select className="chip" value={s.avatar} onChange={(e) => patch({ avatar: e.target.value as typeof s.avatar, tone: '' })} aria-label="Avatar">
              {AVATARS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="ex-info reveal">
          <p className="eyebrow">
            {CATEGORY_LABEL[ex.category]} · <Level n={ex.level} /> {['', 'Beginner', 'Intermediate', 'Advanced'][ex.level]}
          </p>
          <h1 className="display">{ex.name}</h1>
          <p className="lede">{ex.summary}</p>
          <div className="muscles">
            {ex.primary.map((r) => (
              <a key={r} className="chip muscle primary" href={`#region-${r}`}>
                <span className="dot" /> {REGION_BY_ID[r].name}
              </a>
            ))}
            {ex.secondary.map((r) => (
              <a key={r} className="chip muscle secondary" href={`#region-${r}`}>
                <span className="dot" /> {REGION_BY_ID[r].name}
              </a>
            ))}
          </div>
          <p className="small muted">Glowing: main muscles (bright) and helpers (soft). {ex.primary.map((r) => REGION_BY_ID[r].anatomy).join('; ')}.</p>
          <div className="maker-meta">
            <div>
              <span className="num">{ex.mode === 'reps' ? ex.reps : ex.seconds}</span>
              <small>{ex.mode === 'reps' ? 'reps' : 'seconds'}{ex.sides ? ' / side' : ''}</small>
            </div>
            <div>
              <span className="num">{repSeconds(ex).toFixed(1)}s</span>
              <small>{ex.mode === 'reps' ? 'per rep' : 'breath cycle'}</small>
            </div>
            <div>
              <span className="num">{ex.met}</span>
              <small>
                METs (<a href={REFS.compendium.url} target="_blank" rel="noopener noreferrer">Compendium</a>)
              </small>
            </div>
          </div>
          <div className="row">
            <button className="btn primary big" onClick={practice}>
              <Icon name="play" /> Follow 3 sets
            </button>
            <button className="btn" onClick={addToDraft}>
              <Icon name="plus" size={16} /> Add to a workout
            </button>
          </div>
        </div>
      </div>

      <div className="ex-notes">
        <div className="card pad">
          <h2 className="h3">How to do it</h2>
          <ol className="cues">
            {ex.cues.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </div>
        <div className="card pad">
          <h2 className="h3">Watch out for</h2>
          <ul className="mistakes">
            {ex.mistakes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <h2 className="h3" style={{ marginTop: 20 }}>
            Breathing
          </h2>
          <p className="muted">{ex.breathe}</p>
        </div>
        <div className="card pad">
          <h2 className="h3">Make it fit you</h2>
          {ex.easier && EX_BY_ID[ex.easier] && (
            <a className="swap" href={`#ex-${ex.easier}`}>
              <span className="tag good">Easier</span> {EX_BY_ID[ex.easier].name} <Icon name="right" size={14} />
            </a>
          )}
          {ex.harder && EX_BY_ID[ex.harder] && (
            <a className="swap" href={`#ex-${ex.harder}`}>
              <span className="tag bad">Harder</span> {EX_BY_ID[ex.harder].name} <Icon name="right" size={14} />
            </a>
          )}
          {!ex.easier && !ex.harder && <p className="muted">Slow the tempo to make it harder; shorten the range to make it easier.</p>}
          <p className="small muted" style={{ marginTop: 14 }}>
            Use the speed control to slow the coach down — slower reps are harder and teach better form.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section">
          <h2 className="h2">
            More for the <em>{ex.primary.map((r) => REGION_BY_ID[r].name.toLowerCase()).join(' & ')}</em>
          </h2>
          <div className="grid-auto" style={{ ['--min' as string]: '190px' }}>
            {related.map((e) => (
              <ExerciseCard key={e.id} ex={e} size={220} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
