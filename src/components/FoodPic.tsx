import { memo, type ReactElement } from 'react';
import type { Food } from '../data/foodTypes';
import { hash, rng } from '../lib/format';

/** A food picture: a Fluent 3D emoji (MIT) where one exists, otherwise a procedurally drawn bowl in the food's own colours. */
export const FoodPic = memo(function FoodPic({ food, size = 56, className }: { food: Food; size?: number; className?: string }) {
  if ('img' in food.pic) {
    return <img className={`foodpic ${className ?? ''}`} src={food.pic.img} alt="" width={size} height={size} loading="lazy" draggable={false} style={food.pic.filter ? { filter: food.pic.filter } : undefined} />;
  }
  return <Bowl id={food.id} spec={food.pic.bowl} size={size} className={className} />;
});

function Bowl({ id, spec, size, className }: { id: string; spec: [string, string, string]; size: number; className?: string }) {
  const [c1, c2, shape] = spec;
  const r = rng(hash(id));
  const g = `g${hash(id).toString(36)}`;
  const items: ReactElement[] = [];
  const surface = (x: number) => 50 - 9 * Math.max(0, 1 - ((x - 50) / 33) ** 2);
  const count: Record<string, number> = { grain: 70, bean: 30, disc: 46, sprout: 22, cube: 11, sphere: 14, almond: 18, crescent: 16, seed: 120, leaf: 14, pod: 10, mushroom: 9, sheet: 4, powder: 60, puree: 0 };
  const n = count[shape] ?? 30;
  const pts = Array.from({ length: n }, () => {
    const x = 18 + r() * 64;
    const top = surface(x);
    const y = top + r() * (55 - top) * 0.9;
    return { x, y, a: r() * 180, s: 0.8 + r() * 0.45, k: r() };
  }).sort((a, b) => a.y - b.y);

  pts.forEach((p, i) => {
    const key = i;
    const fill = p.k > 0.75 ? c2 : c1;
    switch (shape) {
      case 'grain':
        items.push(<ellipse key={key} cx={p.x} cy={p.y} rx={2.3 * p.s} ry={1.15 * p.s} fill={fill} stroke={c2} strokeWidth={0.3} transform={`rotate(${p.a} ${p.x} ${p.y})`} />);
        break;
      case 'bean':
      case 'sprout':
        items.push(
          <g key={key} transform={`rotate(${p.a} ${p.x} ${p.y})`}>
            <ellipse cx={p.x} cy={p.y} rx={4.2 * p.s} ry={2.7 * p.s} fill={c1} stroke={c2} strokeWidth={0.5} />
            <ellipse cx={p.x - 1} cy={p.y - 0.9} rx={1.6 * p.s} ry={0.7 * p.s} fill="#fff" opacity={0.35} />
            {shape === 'sprout' && <path d={`M${p.x + 3.5} ${p.y} q 5 -1 7 -5`} stroke={c2} strokeWidth={1.1} fill="none" strokeLinecap="round" />}
            {shape === 'bean' && c2 === '#e9e2d6' && <ellipse cx={p.x + 1.5} cy={p.y} rx={1.1} ry={0.5} fill={c2} />}
          </g>,
        );
        break;
      case 'disc':
        items.push(<ellipse key={key} cx={p.x} cy={p.y} rx={2.6 * p.s} ry={1.9 * p.s} fill={fill} stroke={c2} strokeWidth={0.4} />);
        break;
      case 'seed':
        items.push(<ellipse key={key} cx={p.x} cy={p.y} rx={1.1 * p.s} ry={0.75 * p.s} fill={fill} transform={`rotate(${p.a} ${p.x} ${p.y})`} />);
        break;
      case 'powder':
        items.push(<circle key={key} cx={p.x} cy={p.y - 2} r={0.6 * p.s} fill={c2} opacity={0.6} />);
        break;
      case 'cube': {
        const w = 6.5 * p.s;
        const { x, y } = p;
        items.push(
          <g key={key}>
            <polygon points={`${x - w},${y - w * 0.3} ${x},${y - w * 0.75} ${x + w},${y - w * 0.3} ${x},${y + w * 0.15}`} fill={c1} />
            <polygon points={`${x - w},${y - w * 0.3} ${x},${y + w * 0.15} ${x},${y + w} ${x - w},${y + w * 0.55}`} fill={c2} />
            <polygon points={`${x + w},${y - w * 0.3} ${x},${y + w * 0.15} ${x},${y + w} ${x + w},${y + w * 0.55}`} fill={c2} opacity={0.75} />
          </g>,
        );
        break;
      }
      case 'sphere':
        items.push(
          <g key={key}>
            <circle cx={p.x} cy={p.y} r={4.6 * p.s} fill={`url(#${g}s)`} />
            <circle cx={p.x - 1.5} cy={p.y - 1.6} r={1.2 * p.s} fill="#fff" opacity={0.45} />
          </g>,
        );
        break;
      case 'almond':
        items.push(<path key={key} d={`M${p.x - 5 * p.s} ${p.y} Q ${p.x} ${p.y - 4.2 * p.s} ${p.x + 5 * p.s} ${p.y} Q ${p.x} ${p.y + 3 * p.s} ${p.x - 5 * p.s} ${p.y} Z`} fill={fill} stroke={c2} strokeWidth={0.5} transform={`rotate(${p.a - 90} ${p.x} ${p.y})`} />);
        break;
      case 'crescent':
        items.push(<path key={key} d={`M${p.x - 4} ${p.y} q 4 -7 8 0 q -4 -3.5 -8 0 Z`} fill={c1} stroke={c2} strokeWidth={1.6} strokeLinejoin="round" transform={`rotate(${p.a} ${p.x} ${p.y})`} />);
        break;
      case 'leaf':
        items.push(<path key={key} d={`M${p.x - 7} ${p.y} Q ${p.x} ${p.y - 6} ${p.x + 7} ${p.y} Q ${p.x} ${p.y + 4} ${p.x - 7} ${p.y} Z M${p.x - 7} ${p.y} L ${p.x + 7} ${p.y}`} fill={fill} stroke={c2} strokeWidth={0.6} transform={`rotate(${p.a} ${p.x} ${p.y})`} />);
        break;
      case 'pod':
        items.push(<rect key={key} x={p.x - 9} y={p.y - 2.2} width={18} height={4.4} rx={2.2} fill={fill} stroke={c2} strokeWidth={0.6} transform={`rotate(${p.a} ${p.x} ${p.y})`} />);
        break;
      case 'mushroom':
        items.push(
          <g key={key}>
            <rect x={p.x - 1.8} y={p.y - 1} width={3.6} height={6} rx={1.5} fill="#f3ead9" />
            <path d={`M${p.x - 6.5 * p.s} ${p.y} Q ${p.x} ${p.y - 9 * p.s} ${p.x + 6.5 * p.s} ${p.y} Z`} fill={c1} stroke={c2} strokeWidth={0.6} />
          </g>,
        );
        break;
      case 'sheet':
        items.push(<rect key={key} x={p.x - 12} y={p.y - 7} width={24} height={14} rx={1.5} fill={c1} stroke={c2} strokeWidth={0.8} transform={`rotate(${p.a / 6 - 15} ${p.x} ${p.y})`} />);
        break;
    }
  });

  const mound = shape === 'puree' || shape === 'powder';
  return (
    <svg className={`foodpic bowl ${className ?? ''}`} viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id={`${g}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbfaf7" />
          <stop offset="1" stopColor="#d9d3ca" />
        </linearGradient>
        <radialGradient id={`${g}s`} cx="0.35" cy="0.35" r="0.75">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </radialGradient>
        <radialGradient id={`${g}m`} cx="0.4" cy="0.2" r="0.9">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </radialGradient>
        <clipPath id={`${g}c`}>
          <path d="M8 18 H92 V56 A42 12 0 0 1 8 56 Z" />
        </clipPath>
      </defs>
      <ellipse cx="50" cy="90" rx="30" ry="5" fill="#000" opacity="0.16" />
      <path d="M10 54 A40 12 0 0 0 90 54 Q 88 84 50 87 Q 12 84 10 54 Z" fill={`url(#${g}b)`} />
      <ellipse cx="50" cy="54" rx="40" ry="11" fill="#cfc7bb" />
      <g clipPath={`url(#${g}c)`}>
        <ellipse cx="50" cy="55" rx="37" ry="9.5" fill={c2} />
        {mound ? (
          <>
            <path d="M14 56 Q 20 36 50 33 Q 80 36 86 56 Z" fill={`url(#${g}m)`} />
            {shape === 'puree' && <path d="M32 46 q 10 -9 22 -4 q 9 4 2 8 q -8 3 -12 -2" fill="none" stroke={c2} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />}
            {shape === 'puree' && <circle cx="56" cy="44" r="2.2" fill="#e8c24a" opacity="0.8" />}
          </>
        ) : (
          <path d="M14 56 Q 22 40 50 39 Q 78 40 86 56 Z" fill={c2} opacity="0.85" />
        )}
        {items}
      </g>
      <path d="M10 54 A40 12 0 0 0 90 54" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.2" />
    </svg>
  );
}
