import { useEffect, useMemo, useState } from 'react';
import { Figure } from '../components/Figure';
import { Icon } from '../components/Icon';
import { Poster } from '../components/Poster';
import { Emoji, ExtLink, Level } from '../components/ui';
import { EX_BY_ID } from '../data/exercises';
import { PROGRAM_BY_ID, resolveWorkout } from '../data/programs';
import { REFS } from '../data/refs';
import { REGION_BY_ID } from '../data/regions';
import { minutes } from '../lib/format';
import { go } from '../lib/router';
import { SECTION_LABEL, summary, type Item, type Section } from '../lib/workout';
import { workouts } from '../state/data';
import { useSettings } from '../state/settings';

export default function ProgramDetail({ id }: { id: string }) {
  const s = useSettings();
  const custom = workouts.use();
  const w = useMemo(() => resolveWorkout(id, custom), [id, custom]);
  const reel = useMemo(() => (w ? [...w.main, ...w.warmup].map((i) => EX_BY_ID[i.ex]).filter(Boolean) : []), [w]);
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setK((x) => x + 1), 4500);
    return () => clearInterval(t);
  }, []);
  if (!w) {
    return (
      <div className="page narrow center-page">
        <Emoji name="seedling" size={90} />
        <h1 className="display">Program not found.</h1>
        <a className="btn primary" href="#programs">
          All programs
        </a>
      </div>
    );
  }
  const sum = summary(w, s.profile.weight);
  const ex = reel[k % reel.length];
  const isCustom = !PROGRAM_BY_ID[w.id] && custom.some((c) => c.id === w.id);
  const sections: [Section, Item[]][] = [
    ['warmup', w.warmup],
    ['main', w.main],
    ['cooldown', w.cooldown],
  ];

  return (
    <div className="page">
      <a className="back" href="#programs">
        <Icon name="left" size={16} /> Programs
      </a>
      <div className="prog-hero">
        <div className="prog-hero-text reveal">
          <p className="eyebrow">
            <span aria-hidden="true">{w.emoji}</span> {PROGRAM_BY_ID[w.id]?.group ?? 'Your workout'}
          </p>
          <h1 className="display">{w.name}</h1>
          {w.blurb && <p className="lede">{w.blurb}</p>}
          <div className="maker-meta">
            <div>
              <span className="num">{minutes(sum.seconds)}</span>
              <small>total</small>
            </div>
            <div>
              <span className="num">{sum.count}</span>
              <small>exercises</small>
            </div>
            <div>
              <span className="num">~{sum.kcal}</span>
              <small>kcal</small>
            </div>
            {w.level && (
              <div>
                <Level n={w.level} />
                <small>{['', 'Beginner', 'Intermediate', 'Advanced'][w.level]}</small>
              </div>
            )}
          </div>
          <p className="small muted">Works: {w.focus.map((r) => REGION_BY_ID[r]?.name).join(' · ')}</p>
          <div className="row" style={{ marginTop: 18 }}>
            <a className="btn primary big" href={`#play-${w.id}`}>
              <Icon name="play" /> Start follow-along
            </a>
            {isCustom ? (
              <>
                <a className="btn" href={`#builder-${w.id}`}>
                  <Icon name="edit" size={16} /> Edit
                </a>
                <button
                  className="btn ghost"
                  onClick={() => {
                    if (confirm(`Delete “${w.name}”?`)) {
                      workouts.set((l) => l.filter((x) => x.id !== w.id));
                      go('programs');
                    }
                  }}
                >
                  <Icon name="trash" size={16} /> Delete
                </button>
              </>
            ) : (
              <a className="btn" href={`#builder?from=${w.id}`}>
                <Icon name="edit" size={16} /> Customise a copy
              </a>
            )}
          </div>
          {w.source && REFS[w.source] && (
            <p className="small muted" style={{ marginTop: 14 }}>
              Based on: <ExtLink href={REFS[w.source].url}>{REFS[w.source].title}</ExtLink>
            </p>
          )}
        </div>
        <div className="prog-hero-stage card">
          {ex && <Figure anim={ex.anim} highlight={ex.primary} secondary={ex.secondary} smooth interactive label={`Preview of ${ex.name}`} />}
          {ex && (
            <div className="maker-now">
              <span className="tag accent">Trailer</span> <b>{ex.name}</b>
            </div>
          )}
        </div>
      </div>

      {sections.map(([sec, items]) =>
        items.length ? (
          <section key={sec} className="section prog-section">
            <div className="section-head">
              <h2 className="h2">{SECTION_LABEL[sec]}</h2>
              <p className="muted">
                {sec === 'main' && w.rounds > 1 ? `${w.rounds} rounds · ` : ''}
                {sec === 'main' ? `${w.restBetween} s rest between moves` : sec === 'warmup' ? 'Raise the pulse, mobilise the joints' : 'Stretch what you worked, slow the breath'}
              </p>
            </div>
            <ol className="prog-list">
              {items.map((it, i) => {
                const e = EX_BY_ID[it.ex];
                return (
                  <li key={i}>
                    <a className="prog-row card flat" href={`#ex-${e.id}`}>
                      <span className="prog-n num">{String(i + 1).padStart(2, '0')}</span>
                      <Poster ex={e} size={140} />
                      <div className="prog-row-text">
                        <b>{e.name}</b>
                        <span className="small muted">{e.summary}</span>
                      </div>
                      <span className="prog-dose num">
                        {it.sets > 1 ? `${it.sets} × ` : ''}
                        {it.mode === 'reps' ? `${it.reps} reps` : `${it.seconds} s`}
                        {e.sides ? <small> each side</small> : null}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null,
      )}
    </div>
  );
}
