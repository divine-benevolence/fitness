import type { Exercise } from '../data/exercises';
import { CATEGORY_LABEL } from '../data/exercises';
import { REGION_BY_ID } from '../data/regions';
import { Poster } from './Poster';
import { Level } from './ui';

export function ExerciseCard({ ex, size = 260, extra }: { ex: Exercise; size?: number; extra?: React.ReactNode }) {
  return (
    <a className="card ex-card" href={`#ex-${ex.id}`}>
      <Poster ex={ex} size={size} />
      <div className="ex-card-body">
        <div className="row between">
          <span className={`tag cat-${ex.category}`}>{CATEGORY_LABEL[ex.category]}</span>
          <Level n={ex.level} />
        </div>
        <h3 className="ex-card-name">{ex.name}</h3>
        <p className="small muted">
          {ex.mode === 'reps' ? `${ex.reps} reps` : `${ex.seconds} s`}
          {ex.sides ? ' · each side' : ''}
          {ex.equipment ? ` · ${ex.equipment}` : ''} · {ex.primary.map((r) => REGION_BY_ID[r].name).join(', ')}
        </p>
        {extra}
      </div>
    </a>
  );
}
