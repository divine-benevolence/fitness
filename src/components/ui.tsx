import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export const EMOJI = {
  muscle: '1f4aa',
  salad: '1f957',
  lungs: '1fac1',
  moon: '1f319',
  lotus: '1f9d8',
  bed: '1f6cc',
  runner: '1f3c3',
  walker: '1f6b6',
  fire: '1f525',
  drop: '1f4a7',
  heart: '2764-fe0f',
  brain: '1f9e0',
  seedling: '1f331',
  blossom: '1f338',
  herb: '1f33f',
  sunflower: '1f33b',
  label: '1f3f7-fe0f',
  cookie: '1f36a',
  stop: '1f6d1',
  warning: '26a0-fe0f',
  check: '2705',
  cart: '1f6d2',
  search: '1f50d',
  sun: '1f31e',
  leg: '1f9b5',
  lifter: '1f3cb-fe0f',
  pill: '1f48a',
  handshake: '1f91d',
  juggle: '1f939',
  hands: '1f64f',
} as const;

/** A Fluent 3D emoji picture (Microsoft, MIT licence), self-hosted. */
export function Emoji({ name, size = 28, className }: { name: keyof typeof EMOJI; size?: number; className?: string }) {
  return <img className={`emoji ${className ?? ''}`} src={`food/${EMOJI[name]}.webp`} width={size} height={size} alt="" draggable={false} />;
}

export function Seg<T extends string | number>({ value, options, onChange, label, small }: { value: T; options: { value: T; label: ReactNode; title?: string }[]; onChange: (v: T) => void; label?: string; small?: boolean }) {
  return (
    <div className={`seg ${small ? 'small' : ''}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value} title={o.title} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ value, onChange, min = 0, max = 999, step = 1, unit, label, format }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; unit?: string; label?: string; format?: (v: number) => string }) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, Math.round(v / step) * step)));
  return (
    <div className="stepper" aria-label={label}>
      <button type="button" onClick={() => set(value - step)} disabled={value <= min} aria-label={`Decrease ${label ?? ''}`}>
        <Icon name="minus" size={16} />
      </button>
      <span className="num">
        {format ? format(value) : value}
        {unit && <small>{unit}</small>}
      </span>
      <button type="button" onClick={() => set(value + step)} disabled={value >= max} aria-label={`Increase ${label ?? ''}`}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

export function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: ReactNode; hint?: ReactNode }) {
  return (
    <label className="toggle">
      <span className="toggle-text">
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-ui" aria-hidden="true" />
    </label>
  );
}

export function Ring({ value, size = 220, stroke = 10, children, color, track, className }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string; track?: string; className?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className={`ring ${className ?? ''}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track ?? 'var(--line)'} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color ?? 'var(--accent)'} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div className="ring-inner">{children}</div>
    </div>
  );
}

export function PageHead({ eyebrow, title, lede, children, emoji }: { eyebrow?: ReactNode; title: ReactNode; lede?: ReactNode; children?: ReactNode; emoji?: keyof typeof EMOJI }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && (
          <p className="eyebrow">
            {emoji && <Emoji name={emoji} size={22} />}
            {eyebrow}
          </p>
        )}
        <h1 className="display">{title}</h1>
        {lede && <p className="lede">{lede}</p>}
      </div>
      {children && <div className="page-head-side">{children}</div>}
    </header>
  );
}

export function Level({ n }: { n: number }) {
  return (
    <span className="level" title={['', 'Beginner', 'Intermediate', 'Advanced'][n]} aria-label={['', 'Beginner', 'Intermediate', 'Advanced'][n]}>
      {[1, 2, 3].map((i) => (
        <i key={i} className={i <= n ? 'on' : ''} />
      ))}
    </span>
  );
}

export function ExtLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`ext ${className ?? ''}`}>
      {children}
      <Icon name="external" size={13} />
    </a>
  );
}

/** A button that asks for a second tap before doing something destructive (no browser dialogs, which some hosts block). */
export function ConfirmButton({ className = 'btn', ask, onConfirm, children }: { className?: string; ask: ReactNode; onConfirm: () => void; children: ReactNode }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      className={`${className} ${armed ? 'armed' : ''}`}
      aria-live="polite"
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? ask : children}
    </button>
  );
}
