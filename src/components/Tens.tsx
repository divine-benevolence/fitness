import { useState } from 'react';
import { REFS } from '../data/refs';
import { todayKey } from '../lib/format';
import { countDone, squatsOf, TEN_BY_ID, TENS, tensOf, type TenId, type TenState } from '../lib/tens';
import { emptyDay, journal, logDay, tensPrefs } from '../state/data';
import { useSettings } from '../state/settings';
import { Icon } from './Icon';
import { Emoji, ExtLink, Seg, Stepper, Toggle } from './ui';

export function useTens(key = todayKey()) {
  const j = journal.use();
  const prefs = tensPrefs.use();
  const age = useSettings().profile.age;
  return tensOf(j, key, prefs, age);
}

/** A ring of ten arcs, one per S, each filling as the day goes. */
export function TenDial({ state, size = 180 }: { state: Record<TenId, TenState>; size?: number }) {
  const n = countDone(state);
  const r = 42;
  const c = 2 * Math.PI * r;
  const seg = c / 10;
  const len = seg - 6.5;
  return (
    <svg className="ten-dial" viewBox="-50 -50 100 100" width={size} height={size} role="img" aria-label={`${n} of the 10 S’s done today`}>
      {TENS.map((t, i) => (
        <g key={t.id} transform={`rotate(${i * 36 - 90 + 4.5})`} fill="none" strokeWidth={7} strokeLinecap="round" stroke={t.color}>
          <circle r={r} strokeOpacity={0.2} strokeDasharray={`${len} ${c}`} />
          {state[t.id].value > 0 && <circle r={r} strokeDasharray={`${len * state[t.id].value} ${c}`} />}
        </g>
      ))}
      <text className="num" y={3} textAnchor="middle">
        {n}
      </text>
      <text className="ten-dial-of" y={16} textAnchor="middle">
        of 10
      </text>
    </svg>
  );
}

/** Dial plus ten links: the summary used on Home and Garden. */
export function TenStrip() {
  const state = useTens();
  return (
    <div className="card pad ten-strip">
      <a href="#tens" aria-label="Open the 10 S’s">
        <TenDial state={state} size={170} />
      </a>
      <ul>
        {TENS.map((t) => (
          <li key={t.id}>
            <a className={`ten-chip ${state[t.id].value >= 1 ? 'done' : ''}`} href={`#tens?s=${t.id}`} style={{ ['--c' as string]: t.color }}>
              <Emoji name={t.emoji} size={30} />
              <span>
                <b>{t.name}</b>
                <small className="muted">{state[t.id].text}</small>
              </span>
              {state[t.id].value >= 1 && <Icon name="check" size={16} />}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SKILLS = ['Juggling', 'Writing with my other hand', 'A new language, out loud', 'An instrument', 'Drawing from life', 'Dancing'];

function Savor() {
  const j = journal.use();
  const key = todayKey();
  const lines = j[key]?.savor ?? [];
  // one earlier entry, the same one all day
  const past = Object.keys(j)
    .filter((k) => k < key)
    .sort()
    .flatMap((k) => (j[k].savor ?? []).filter((x) => x.trim()).map((text) => ({ k, text })));
  const back = past.length ? past[Math.floor(Date.now() / 86400000) % past.length] : null;
  return (
    <div className="stack">
      {['Something small', 'Someone', 'Something about today'].map((ph, i) => (
        <input
          key={ph}
          className="input"
          placeholder={ph}
          aria-label={`Grateful for, ${i + 1} of 3: ${ph.toLowerCase()}`}
          value={lines[i] ?? ''}
          maxLength={200}
          onChange={(e) => {
            const text = e.target.value;
            logDay((d) => ({ ...d, savor: [0, 1, 2].map((n) => (n === i ? text : (d.savor?.[n] ?? ''))) }));
          }}
        />
      ))}
      {back && (
        <p className="small muted">
          On {new Date(`${back.k}T12:00:00`).toLocaleDateString([], { day: 'numeric', month: 'long' })} you savored: “{back.text}”
        </p>
      )}
    </div>
  );
}

function Invite() {
  const [said, setSaid] = useState('');
  const url = `${location.origin}${location.pathname}#play-fa-full-10-2`;
  return (
    <button
      className="btn small"
      onClick={async () => {
        try {
          if (navigator.share) await navigator.share({ title: 'Ten minutes together?', text: 'Do this 10-minute class with me:', url });
          else {
            await navigator.clipboard.writeText(url);
            setSaid('Link copied');
          }
        } catch (e) {
          if ((e as Error).name !== 'AbortError') setSaid('Couldn’t copy the link');
        }
      }}
    >
      {said || 'Invite someone to a class'}
    </button>
  );
}

function Control({ id }: { id: TenId }) {
  const j = journal.use();
  const prefs = tensPrefs.use();
  const d = j[todayKey()] ?? emptyDay();
  switch (id) {
    case 'sunlight':
      return <Stepper label="minutes of daylight" value={d.sun ?? 0} max={600} step={5} unit="min" onChange={(v) => logDay((x) => ({ ...x, sun: v }))} />;
    case 'squats': {
      const auto = squatsOf(d) - (d.squats ?? 0);
      return (
        <div className="stack">
          <div className="row">
            <Stepper label="squats" value={d.squats ?? 0} max={1000} step={10} onChange={(v) => logDay((x) => ({ ...x, squats: v }))} />
            {auto > 0 && <span className="small muted">+ {auto} from classes</span>}
          </div>
          <div className="row">
            <span className="label">Goal</span>
            <Seg small label="Daily squat goal" value={prefs.squatGoal} onChange={(v) => tensPrefs.set((p) => ({ ...p, squatGoal: v }))} options={[10, 30, 50, 100].map((n) => ({ value: n, label: n }))} />
          </div>
        </div>
      );
    }
    case 'strength':
      return <Toggle on={!!d.trained} onChange={(v) => logDay((x) => ({ ...x, trained: v }))} label="I trained somewhere else today" hint="Mojo classes count themselves" />;
    case 'supplements':
      return <Toggle on={!!d.supps} onChange={(v) => logDay((x) => ({ ...x, supps: v }))} label="Took mine, or none needed" />;
    case 'social':
      return <Toggle on={!!d.social} onChange={(v) => logDay((x) => ({ ...x, social: v }))} label="I spent real time with someone" />;
    case 'skillset':
      return (
        <div className="stack">
          <input className="input" list="skill-ideas" placeholder="What are you bad at, for now?" aria-label="The skill you are learning" value={prefs.skill} maxLength={80} onChange={(e) => tensPrefs.set((p) => ({ ...p, skill: e.target.value }))} />
          <datalist id="skill-ideas">
            {SKILLS.map((x) => (
              <option key={x} value={x} />
            ))}
          </datalist>
          <Stepper label="minutes of awkward practice" value={d.skillMin ?? 0} max={600} step={5} unit="min" onChange={(v) => logDay((x) => ({ ...x, skillMin: v }))} />
        </div>
      );
    case 'savor':
      return <Savor />;
    default:
      return null; // sleep, stress and stillness fill themselves from their own tools
  }
}

/** One S: today's progress, the way to log it, and why it is on the list. `linked` adds the way back to all ten. */
export function TenCard({ id, linked = false }: { id: TenId; linked?: boolean }) {
  const t = TEN_BY_ID[id];
  const st = useTens()[id];
  const n = TENS.indexOf(t) + 1;
  const done = st.value >= 1;
  return (
    <section className={`card pad ten-card ${done ? 'done' : ''}`} id={`ten-${id}`} style={{ ['--c' as string]: t.color, ['--v' as string]: st.value }}>
      <header>
        <Emoji name={t.emoji} size={52} />
        <div>
          <p className="label">{linked ? <a href="#tens">No. {n} of the 10 S’s</a> : `No. ${n}`}</p>
          <h2 className="h3">{t.name}</h2>
        </div>
        <span className={`ten-tick ${done ? 'on' : ''}`} aria-hidden="true">
          <Icon name="check" size={18} />
        </span>
      </header>
      <p className="ten-tag">{t.tagline}</p>
      <div className="ten-bar" aria-hidden="true">
        <i />
      </div>
      <p className="small num">
        {st.text}
        {done && <span className="sr-only"> (done)</span>}
      </p>
      <Control id={id} />
      <div className="row">
        {t.cta && !(linked && location.hash === t.href) && (
          <a className="btn small" href={t.href}>
            {t.cta} <Icon name="right" size={14} />
          </a>
        )}
        {id === 'social' && <Invite />}
      </div>
      <details>
        <summary>Why it’s on the list</summary>
        <p className="small">{t.why}</p>
        <p className="small muted">
          {t.refs.map((r, i) => (
            <span key={r}>
              {i > 0 && ' · '}
              <ExtLink href={REFS[r].url}>
                {REFS[r].who}, {REFS[r].year}
              </ExtLink>
            </span>
          ))}
        </p>
      </details>
    </section>
  );
}
