import { petals, type DayLog } from '../state/data';

const PETALS: { key: 'move' | 'nourish' | 'breathe' | 'sleep'; color: string; label: string }[] = [
  { key: 'move', color: 'var(--accent)', label: 'Move' },
  { key: 'nourish', color: '#6dbb63', label: 'Nourish' },
  { key: 'breathe', color: '#5fb7e8', label: 'Breathe' },
  { key: 'sleep', color: '#9b8bd1', label: 'Sleep' },
];

/** A day drawn as a flower: one petal each for move, nourish, breathe and sleep; the petal grows as the day fills. */
export function Flower({ day, size = 120, labels = false, animate = true }: { day?: DayLog; size?: number; labels?: boolean; animate?: boolean }) {
  const p = petals(day);
  const any = p.move + p.nourish + p.breathe + p.sleep > 0;
  return (
    <svg className={`flower ${animate ? 'grow' : ''}`} viewBox={labels ? '-78 -78 156 156' : '-58 -58 116 116'} width={size} height={size} role="img" aria-label={`Move ${Math.round(p.move * 100)}%, nourish ${Math.round(p.nourish * 100)}%, breathe ${Math.round(p.breathe * 100)}%, sleep ${Math.round(p.sleep * 100)}%`}>
      {PETALS.map((pt, i) => {
        const v = p[pt.key];
        const len = 14 + 34 * v;
        const ang = i * 90 - 45;
        const petal = (l: number) => `M0 0 C ${l * 0.5} -${l * 0.42} ${l * 0.95} -${l * 0.3} ${l} 0 C ${l * 0.95} ${l * 0.3} ${l * 0.5} ${l * 0.42} 0 0 Z`;
        return (
          <g key={pt.key} transform={`rotate(${ang})`}>
            <path d={petal(48)} fill="none" stroke={pt.color} strokeOpacity={0.32} strokeWidth={1.2} strokeDasharray={v >= 1 ? undefined : '2.5 2.5'} />
            {v > 0 && <path d={petal(len)} fill={pt.color} opacity={0.4 + 0.6 * v} style={{ ['--d' as string]: `${i * 0.08}s` }} />}
            {labels && (
              <text x={62} y={3} transform={`rotate(${-ang} 62 0)`} className="flower-label" textAnchor="middle">
                {pt.label}
              </text>
            )}
          </g>
        );
      })}
      <circle r={any ? 9 : 6} fill={any ? '#ffd166' : 'var(--line2)'} />
      {p.water > 0 && <circle r={13 + p.water * 4} fill="none" stroke="#5fb7e8" strokeOpacity={0.5} strokeDasharray="2 3" />}
    </svg>
  );
}
