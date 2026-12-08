import { useMemo, useState } from 'react';
import { ExerciseCard } from '../components/ExerciseCard';
import { Icon } from '../components/Icon';
import { PageHead, Seg } from '../components/ui';
import { CATEGORY_LABEL, EXERCISES, type Category } from '../data/exercises';
import { BODY_GROUPS, REGION_BY_ID, type Region } from '../data/regions';
import { useRoute } from '../lib/router';

export default function Library() {
  const r = useRoute();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [group, setGroup] = useState<string>(() => {
    const reg = r.query.get('region') as Region | null;
    return reg && REGION_BY_ID[reg] ? REGION_BY_ID[reg].group : 'all';
  });
  const [level, setLevel] = useState<number>(0);
  const [noProps, setNoProps] = useState(false);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const regs = group === 'all' ? null : BODY_GROUPS.find((g) => g.id === group)!.regions;
    return EXERCISES.filter(
      (e) =>
        (cat === 'all' || e.category === cat) &&
        (!regs || e.primary.some((x) => regs.includes(x)) || e.secondary.some((x) => regs.includes(x))) &&
        (!level || e.level === level) &&
        (!noProps || !e.equipment) &&
        (!needle || `${e.name} ${e.summary} ${e.primary.join(' ')} ${e.secondary.join(' ')}`.toLowerCase().includes(needle)),
    ).sort((a, b) => (regs ? Number(b.primary.some((x) => regs.includes(x))) - Number(a.primary.some((x) => regs.includes(x))) : 0));
  }, [q, cat, group, level, noProps]);

  return (
    <div className="page">
      <PageHead
        eyebrow="Exercise library"
        emoji="runner"
        title={
          <>
            Every move, <em>shown in 3D.</em>
          </>
        }
        lede="No weights, no machines — just you, the floor, and sometimes a wall or a chair. Each card moves; open one to watch it from any angle, at any speed."
      />
      <div className="filters card pad">
        <div className="search">
          <Icon name="search" size={18} />
          <input className="input" placeholder="Search squats, plank, hamstrings…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search exercises" />
        </div>
        <div className="row">
          <Seg small label="Category" value={cat} onChange={setCat} options={[{ value: 'all', label: 'All' }, ...(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => ({ value: c, label: CATEGORY_LABEL[c] }))]} />
        </div>
        <div className="row">
          <Seg small label="Body area" value={group} onChange={setGroup} options={[{ value: 'all', label: 'Whole body' }, ...BODY_GROUPS.map((g) => ({ value: g.id, label: g.name }))]} />
        </div>
        <div className="row">
          <Seg small label="Level" value={level} onChange={setLevel} options={[{ value: 0, label: 'Any level' }, { value: 1, label: 'Beginner' }, { value: 2, label: 'Intermediate' }, { value: 3, label: 'Advanced' }]} />
          <button className={`chip ${noProps ? 'on' : ''}`} onClick={() => setNoProps(!noProps)}>
            Floor only (no wall or chair)
          </button>
          <span className="spacer" />
          <span className="small muted">{list.length} exercises</span>
        </div>
      </div>
      <div className="grid-auto" style={{ ['--min' as string]: '210px', marginTop: 22 }}>
        {list.map((e) => (
          <ExerciseCard key={e.id} ex={e} size={240} />
        ))}
      </div>
      {!list.length && <p className="muted center">Nothing matches — try fewer filters.</p>}
    </div>
  );
}
