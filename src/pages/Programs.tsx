import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Poster } from '../components/Poster';
import { Level, PageHead, Seg } from '../components/ui';
import { EX_BY_ID } from '../data/exercises';
import { PROGRAMS, type ProgramMeta } from '../data/programs';
import { REGION_BY_ID } from '../data/regions';
import { minutes } from '../lib/format';
import { summary, type Workout } from '../lib/workout';
import { workouts } from '../state/data';
import { useSettings } from '../state/settings';

export function ProgramCard({ p }: { p: Workout & Partial<ProgramMeta> }) {
  const s = useSettings();
  const sum = summary(p, s.profile.weight);
  const hero = EX_BY_ID[p.main[0]?.ex ?? p.warmup[0]?.ex];
  return (
    <a className="card prog-card" href={`#program-${p.id}`} style={{ ['--hue' as string]: p.hue ?? 'var(--accent)' }}>
      <div className="prog-art">
        {hero && <Poster ex={hero} size={260} />}
        <span className="prog-emoji" aria-hidden="true">
          {p.emoji ?? '✨'}
        </span>
        <span className="prog-time num">{minutes(sum.seconds)}</span>
      </div>
      <div className="prog-body">
        <div className="row between">
          <span className="tag">{p.group ?? 'Yours'}</span>
          {p.level && <Level n={p.level} />}
        </div>
        <h3 className="h3">{p.name}</h3>
        <p className="small muted clamp3">{p.blurb ?? `${p.main.length} exercises`}</p>
        <p className="small prog-focus">{p.focus.slice(0, 4).map((r) => REGION_BY_ID[r]?.name).join(' · ')}</p>
      </div>
    </a>
  );
}

const GROUPS = ['All', 'Follow-along', 'Body part', 'Full body', 'Everyday'] as const;

export default function Programs() {
  const mine = workouts.use().filter((w) => w.id !== 'quick');
  const [g, setG] = useState<(typeof GROUPS)[number]>('All');
  const list = PROGRAMS.filter((p) => g === 'All' || p.group === g);
  return (
    <div className="page">
      <PageHead
        eyebrow="Programs"
        emoji="fire"
        title={
          <>
            Classes for every <em>body part.</em>
          </>
        }
        lede="Each one opens with a warm-up and closes with stretches matched to the muscles you worked. Follow-along classes run to the minute: 10 or 20, start to finish."
      >
        <a className="btn primary" href="#builder">
          <Icon name="plus" size={16} /> New workout
        </a>
      </PageHead>
      <Seg label="Program type" value={g} onChange={setG} options={GROUPS.map((x) => ({ value: x, label: x }))} />
      <div className="grid-auto reveal" style={{ ['--min' as string]: '260px', marginTop: 22 }}>
        {list.map((p) => (
          <ProgramCard key={p.id} p={p} />
        ))}
      </div>
      {mine.length > 0 && (
        <section className="section">
          <h2 className="h2">Your workouts</h2>
          <div className="grid-auto" style={{ ['--min' as string]: '260px' }}>
            {mine.map((p) => (
              <ProgramCard key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
