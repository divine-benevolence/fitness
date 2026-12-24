import { useMemo, useState } from 'react';
import { Figure } from '../components/Figure';
import { ExerciseCard } from '../components/ExerciseCard';
import { Icon } from '../components/Icon';
import { SessionMaker } from '../components/SessionMaker';
import { TenCard } from '../components/Tens';
import { PageHead } from '../components/ui';
import { EXERCISES, exercisesFor } from '../data/exercises';
import { PROGRAMS } from '../data/programs';
import { BODY_GROUPS, REGION_BY_ID, REGIONS, type Region } from '../data/regions';
import type { Anim } from '../figure/pose';
import { go } from '../lib/router';
import { quickWorkout } from '../lib/workout';
import { workouts } from '../state/data';
import { ProgramCard } from './Programs';

export const IDLE: Anim = {
  cycle: 6,
  view: { az: 22, el: 6 },
  keys: [
    { t: 0, pose: { shAbd: 8 } },
    { t: 0.5, pose: { shAbd: 14, chestFlex: -3, neckFlex: -3, spineTwist: 4 } },
  ],
};

export function startQuick(regions: Region[], name?: string) {
  const w = quickWorkout(regions, name);
  workouts.set((list) => [w, ...list.filter((x) => x.id !== 'quick')]);
  go('play-quick');
}

export default function Move({ region }: { region?: string }) {
  const [sel, setSel] = useState<Region | null>(region && REGION_BY_ID[region as Region] ? (region as Region) : null);
  const [group, setGroup] = useState<string | null>(null);
  const [spin, setSpin] = useState(false);

  const regions: Region[] = sel ? [sel] : group ? BODY_GROUPS.find((g) => g.id === group)!.regions : [];
  const list = useMemo(() => {
    if (!regions.length) return [];
    const seen = new Set<string>();
    return regions.flatMap((r) => exercisesFor(r)).filter((e) => !seen.has(e.id) && seen.add(e.id));
  }, [regions.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const hotspots = useMemo(
    () => ({
      onPick: (r: Region) => {
        setSel(r);
        setGroup(null);
        document.getElementById('region-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
      active: sel,
    }),
    [sel],
  );
  const label = sel ? REGION_BY_ID[sel].name : group ? BODY_GROUPS.find((g) => g.id === group)!.name : '';
  const featured = PROGRAMS.filter((p) => p.group === 'Follow-along').slice(0, 4);

  return (
    <div className="page">
      <PageHead
        eyebrow="Move"
        emoji="muscle"
        title={
          <>
            Your body, <em>in motion.</em>
          </>
        }
        lede={`${EXERCISES.length} bodyweight exercises, each demonstrated by a 3D coach you can spin around. Press play on a follow-along class, or tap a muscle to see what trains it.`}
      >
        <a className="btn" href="#programs">
          All programs
        </a>
        <a className="btn" href="#library">
          Exercise library
        </a>
        <a className="btn" href="#builder">
          <Icon name="plus" size={16} /> Build your own
        </a>
      </PageHead>

      <SessionMaker />

      <div className="section ten-pair">
        <TenCard id="squats" linked />
        <TenCard id="skillset" linked />
      </div>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Body explorer</p>
            <h2 className="h2">
              Tap a muscle. <em>Train it.</em>
            </h2>
          </div>
          <a className="btn ghost" href="#bodymap">
            Open the body mind-map <Icon name="right" size={16} />
          </a>
        </div>
        <div className="explorer">
          <div className="explorer-stage card">
            <Figure anim={IDLE} interactive autoRotate={spin} hotspots={hotspots} highlight={regions} label="Interactive body — select a muscle group" />
            <div className="explorer-tools">
              <button className={`chip ${spin ? 'on' : ''}`} onClick={() => setSpin(!spin)}>
                <Icon name="restart" size={14} /> Turntable
              </button>
              <span className="small muted">Drag to rotate · scroll to zoom</span>
            </div>
          </div>
          <div className="explorer-side" id="region-panel">
            <div className="row" role="group" aria-label="Body groups">
              {BODY_GROUPS.map((g) => (
                <button
                  key={g.id}
                  className={`chip ${group === g.id ? 'on' : ''}`}
                  onClick={() => {
                    setGroup(group === g.id ? null : g.id);
                    setSel(null);
                  }}
                >
                  {g.name}
                </button>
              ))}
            </div>
            {!regions.length ? (
              <div className="explorer-empty">
                <p className="h3">Pick any glowing dot on the body.</p>
                <p className="muted">Or choose a group above. You’ll see every exercise that trains it — and can start a session for exactly that area.</p>
                <div className="region-grid">
                  {REGIONS.map((r) => (
                    <button key={r.id} className="region-pill" onClick={() => setSel(r.id)}>
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="explorer-result">
                <div className="row between">
                  <div>
                    <h3 className="h2" style={{ margin: 0 }}>
                      {label}
                    </h3>
                    <p className="small muted">{sel ? REGION_BY_ID[sel].anatomy : BODY_GROUPS.find((g) => g.id === group)?.blurb}</p>
                  </div>
                  <button className="btn primary" onClick={() => startQuick(regions, label)}>
                    <Icon name="play" /> Session for {label.toLowerCase()}
                  </button>
                </div>
                <p className="small muted">{list.length} exercises · strongest effect first</p>
                <div className="grid-auto" style={{ ['--min' as string]: '170px', ['--gap' as string]: '12px' }}>
                  {list.slice(0, 12).map((e) => (
                    <ExerciseCard key={e.id} ex={e} size={200} />
                  ))}
                </div>
                {list.length > 12 && (
                  <a className="btn ghost" href={`#library?region=${regions[0]}`}>
                    All {list.length} exercises <Icon name="right" size={16} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Ready-made classes</p>
            <h2 className="h2">
              10 and 20 minutes, <em>start to finish.</em>
            </h2>
          </div>
          <a className="btn ghost" href="#programs">
            See all {PROGRAMS.length} <Icon name="right" size={16} />
          </a>
        </div>
        <div className="grid-auto" style={{ ['--min' as string]: '250px' }}>
          {featured.map((p) => (
            <ProgramCard key={p.id} p={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
