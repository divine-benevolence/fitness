import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Poster } from '../components/Poster';
import { PageHead, Seg, Stepper } from '../components/ui';
import { CATEGORY_LABEL, EX_BY_ID, EXERCISES, type Category } from '../data/exercises';
import { resolveWorkout } from '../data/programs';
import { REGION_BY_ID } from '../data/regions';
import { minutes, uid } from '../lib/format';
import { go, useRoute } from '../lib/router';
import { autoCooldown, autoWarmup, item, SECTION_LABEL, summary, worked, type Item, type Section, type Workout } from '../lib/workout';
import { workouts } from '../state/data';
import { useSettings } from '../state/settings';

const blank = (): Workout => ({ id: 'draft', name: 'My workout', focus: [], warmup: [], main: [], cooldown: [], rounds: 2, restBetween: 20, restRounds: 60, custom: true });

export default function Builder({ id }: { id: string }) {
  const r = useRoute();
  const s = useSettings();
  const store = workouts.use();
  const [w, setW] = useState<Workout>(() => {
    const from = r.query.get('from');
    if (from) {
      const src = resolveWorkout(from, store);
      if (src) return { ...structuredClone(src), id: 'draft', name: `${src.name} (my version)`, custom: true };
    }
    if (id) {
      const found = store.find((x) => x.id === id);
      if (found) return structuredClone(found);
    }
    return structuredClone(store.find((x) => x.id === 'draft') ?? blank());
  });
  const [target, setTarget] = useState<Section>('main');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [saved, setSaved] = useState(false);

  const sum = useMemo(() => summary(w, s.profile.weight), [w, s.profile.weight]);
  const focus = useMemo(() => worked(w.main), [w.main]);
  const pickList = useMemo(() => {
    const n = q.trim().toLowerCase();
    return EXERCISES.filter((e) => (cat === 'all' || e.category === cat) && (!n || `${e.name} ${e.primary.join(' ')}`.toLowerCase().includes(n)));
  }, [q, cat]);

  const update = (fn: (w: Workout) => Workout) => {
    setSaved(false);
    setW((prev) => fn(structuredClone(prev)));
  };
  const setItem = (sec: Section, i: number, p: Partial<Item>) => update((x) => ({ ...x, [sec]: x[sec].map((it, j) => (j === i ? { ...it, ...p } : it)) }));
  const move = (sec: Section, i: number, d: number) =>
    update((x) => {
      const list = [...x[sec]];
      const j = i + d;
      if (j < 0 || j >= list.length) return x;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...x, [sec]: list };
    });
  const remove = (sec: Section, i: number) => update((x) => ({ ...x, [sec]: x[sec].filter((_, j) => j !== i) }));
  const add = (exId: string) => {
    const e = EX_BY_ID[exId];
    const isFlow = target !== 'main';
    update((x) => ({ ...x, [target]: [...x[target], item(exId, { sets: isFlow ? 1 : 2, rest: isFlow ? 0 : 30, mode: isFlow && e.category !== 'strength' ? 'time' : e.mode, seconds: isFlow ? 30 : e.seconds })] }));
  };

  const persist = (): Workout => {
    const final = { ...w, id: w.id === 'draft' ? uid('w') : w.id, focus: focus.slice(0, 5), custom: true };
    workouts.set((l) => [final, ...l.filter((x) => x.id !== final.id && x.id !== 'draft')]);
    setW(final);
    setSaved(true);
    return final;
  };

  return (
    <div className="page">
      <PageHead
        eyebrow="Workout builder"
        emoji="fire"
        title={
          <>
            Compose your <em>own session.</em>
          </>
        }
        lede="Add exercises, set the reps or time, the sets and the rests. Let Mojo add a warm-up and cool-down that match the muscles you chose — then press play and follow the coach."
      />
      <div className="builder">
        <div className="builder-main">
          <div className="card pad builder-top">
            <label className="field">
              <span>Name</span>
              <input className="input big-input" value={w.name} onChange={(e) => update((x) => ({ ...x, name: e.target.value }))} />
            </label>
            <div className="builder-globals">
              <label className="field">
                <span>Rounds</span>
                <Stepper label="rounds" value={w.rounds} min={1} max={10} onChange={(v) => update((x) => ({ ...x, rounds: v }))} />
              </label>
              <label className="field">
                <span>Rest between moves</span>
                <Stepper label="rest between moves" value={w.restBetween} min={0} max={180} step={5} unit="s" onChange={(v) => update((x) => ({ ...x, restBetween: v }))} />
              </label>
              <label className="field">
                <span>Rest between rounds</span>
                <Stepper label="rest between rounds" value={w.restRounds} min={0} max={300} step={15} unit="s" onChange={(v) => update((x) => ({ ...x, restRounds: v }))} />
              </label>
            </div>
          </div>

          {(['warmup', 'main', 'cooldown'] as Section[]).map((sec) => (
            <section key={sec} className={`card pad builder-sec ${target === sec ? 'target' : ''}`} onClick={() => setTarget(sec)}>
              <div className="row between">
                <h2 className="h3">{SECTION_LABEL[sec]}</h2>
                <div className="row">
                  {sec === 'warmup' && (
                    <button className="btn small" onClick={() => update((x) => ({ ...x, warmup: autoWarmup(focus.length ? focus : ['quads', 'shoulders']) }))}>
                      ✨ Auto warm-up
                    </button>
                  )}
                  {sec === 'cooldown' && (
                    <button className="btn small" onClick={() => update((x) => ({ ...x, cooldown: autoCooldown(focus.slice(0, 4)) }))}>
                      ✨ Auto cool-down
                    </button>
                  )}
                  <button className={`btn small ${target === sec ? 'primary' : ''}`} onClick={() => setTarget(sec)}>
                    <Icon name="plus" size={14} /> {target === sec ? 'Adding here' : 'Add here'}
                  </button>
                </div>
              </div>
              {!w[sec].length && <p className="muted small">{sec === 'main' ? 'Pick exercises from the list to build the main block.' : sec === 'warmup' ? 'Empty — tap “Auto warm-up” for a matched routine.' : 'Empty — tap “Auto cool-down” for stretches that match.'}</p>}
              <ol className="builder-items">
                {w[sec].map((it, i) => {
                  const e = EX_BY_ID[it.ex];
                  return (
                    <li key={`${it.ex}-${i}`} className="builder-item">
                      <Poster ex={e} size={110} motion="hover" />
                      <div className="builder-item-main">
                        <b>{e.name}</b>
                        <div className="row">
                          <Seg small label="Count by" value={it.mode} onChange={(m) => setItem(sec, i, { mode: m })} options={[{ value: 'reps', label: 'Reps' }, { value: 'time', label: 'Time' }]} />
                          {it.mode === 'reps' ? (
                            <Stepper label="reps" value={it.reps} min={1} max={100} onChange={(v) => setItem(sec, i, { reps: v })} unit="reps" />
                          ) : (
                            <Stepper label="seconds" value={it.seconds} min={5} max={600} step={5} onChange={(v) => setItem(sec, i, { seconds: v })} unit="s" />
                          )}
                          <Stepper label="sets" value={it.sets} min={1} max={10} onChange={(v) => setItem(sec, i, { sets: v })} unit="sets" />
                          {it.sets > 1 && <Stepper label="rest between sets" value={it.rest} min={0} max={300} step={5} onChange={(v) => setItem(sec, i, { rest: v })} unit="s rest" />}
                        </div>
                        {e.sides && <small className="muted">Done on each side</small>}
                      </div>
                      <div className="builder-item-tools">
                        <button className="icon-btn sm" onClick={() => move(sec, i, -1)} aria-label="Move up" disabled={i === 0}>
                          <Icon name="up" size={16} />
                        </button>
                        <button className="icon-btn sm" onClick={() => move(sec, i, 1)} aria-label="Move down" disabled={i === w[sec].length - 1}>
                          <Icon name="down" size={16} />
                        </button>
                        <button className="icon-btn sm" onClick={() => remove(sec, i)} aria-label="Remove">
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>

        <aside className="builder-side">
          <div className="card pad sticky">
            <div className="maker-meta">
              <div>
                <span className="num">{minutes(sum.seconds)}</span>
                <small>total</small>
              </div>
              <div>
                <span className="num">~{sum.kcal}</span>
                <small>kcal</small>
              </div>
              <div>
                <span className="num">{sum.count}</span>
                <small>moves</small>
              </div>
            </div>
            {focus.length > 0 && <p className="small muted">Works: {focus.slice(0, 6).map((x) => REGION_BY_ID[x].name).join(' · ')}</p>}
            <div className="row">
              <button className="btn primary" disabled={!w.main.length && !w.warmup.length && !w.cooldown.length} onClick={() => go(`play-${persist().id}`)}>
                <Icon name="play" /> Save & start
              </button>
              <button className="btn" onClick={persist} disabled={!w.main.length}>
                {saved ? <><Icon name="check" size={16} /> Saved</> : 'Save'}
              </button>
            </div>
            <hr className="divider" />
            <p className="label">Add to {SECTION_LABEL[target].toLowerCase()}</p>
            <div className="search">
              <Icon name="search" size={16} />
              <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find an exercise" aria-label="Find an exercise" />
            </div>
            <div className="row" style={{ margin: '10px 0' }}>
              <select className="input" value={cat} onChange={(e) => setCat(e.target.value as Category | 'all')} aria-label="Category">
                <option value="all">All categories</option>
                {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="picker">
              {pickList.map((e) => (
                <button key={e.id} className="picker-item" onClick={() => add(e.id)}>
                  <Poster ex={e} size={90} motion="hover" />
                  <span>
                    <b>{e.name}</b>
                    <small className="muted">{e.primary.map((x) => REGION_BY_ID[x].name).join(', ')}</small>
                  </span>
                  <Icon name="plus" size={18} />
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
