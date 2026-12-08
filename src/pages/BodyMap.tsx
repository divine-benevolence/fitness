import { useMemo } from 'react';
import { MindMap, type MapNode } from '../components/MindMap';
import { Poster } from '../components/Poster';
import { PageHead } from '../components/ui';
import { exercisesFor } from '../data/exercises';
import { BODY_GROUPS, REGION_BY_ID } from '../data/regions';

const GROUP_COLORS: Record<string, string> = {
  chest: '#e2725b',
  back: '#6aa6d6',
  shoulders: '#b38be0',
  arms: '#f2a03d',
  core: '#4fc3a1',
  glutes: '#e0457b',
  legs: '#3f8ce0',
};

export default function BodyMap() {
  const root = useMemo<MapNode>(
    () => ({
      id: 'body',
      label: 'Your body',
      sub: '7 areas · 16 muscle groups',
      art: <span style={{ fontSize: 40 }}>💪</span>,
      kind: 'root',
      children: BODY_GROUPS.map((g) => ({
        id: `g-${g.id}`,
        label: g.name,
        sub: g.blurb,
        color: GROUP_COLORS[g.id],
        children: g.regions.map((r) => ({
          id: `r-${r}`,
          label: REGION_BY_ID[r].name,
          sub: REGION_BY_ID[r].anatomy.split(',')[0],
          color: GROUP_COLORS[g.id],
          href: `#region-${r}`,
          children: exercisesFor(r)
            .filter((e) => e.primary.includes(r))
            .slice(0, 6)
            .map((e) => ({ id: `e-${r}-${e.id}`, label: e.name, href: `#ex-${e.id}`, color: GROUP_COLORS[g.id], art: <Poster ex={e} size={150} motion="loop" /> })),
        })),
      })),
    }),
    [],
  );
  return (
    <div className="page wide-page">
      <PageHead
        eyebrow="Body mind-map"
        emoji="brain"
        title={
          <>
            A map that <em>moves.</em>
          </>
        }
        lede="Start from the whole body, open an area, then a muscle — and watch the exercises that train it come alive around it. Tap any moving figure to learn it."
      >
        <a className="btn" href="#move">
          3D body explorer
        </a>
      </PageHead>
      <MindMap root={root} initiallyOpen={['g-glutes', 'r-glutes', 'g-core', 'g-legs']} />
    </div>
  );
}
