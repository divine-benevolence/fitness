import { useState } from 'react';
import { VERDICT, type Verdict } from '../../lib/label';
import { Emoji } from '../ui';

/** A product photo from Open Food Facts, or a picture of a label if it's missing or won't load. */
export function ProductPic({ src, size = 44, className }: { src?: string; size?: number; className?: string }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <Emoji name="label" size={size - 6} className={`pp-none ${className ?? ''}`} />;
  return <img className={className} src={src} alt="" width={size} height={size} loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} />;
}

const date = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

/** A rubber stamp. `slam` replays the stamping animation (change the key to stamp again). */
export function Stamp({ verdict, size = 'lg', slam = true, className }: { verdict: Verdict; size?: 'lg' | 'sm' | 'xs'; slam?: boolean; className?: string }) {
  const v = VERDICT[verdict];
  return (
    <div className={`stamp stamp-${size} v-${v.tone} ${slam ? 'slam' : ''} ${className ?? ''}`} role="img" aria-label={`Stamp: ${v.title}`}>
      {size === 'lg' && <span className="stamp-top">Mojo · label check</span>}
      <span className="stamp-word">
        {v.stamp.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </span>
      {size === 'lg' && <span className="stamp-bottom">{date()}</span>}
    </div>
  );
}

/** The empty stamp pad: what's still needed before we can stamp. */
export function StampPending({ missing }: { missing: string[] }) {
  return (
    <div className="stamp stamp-lg stamp-pending" role="img" aria-label="Not stamped yet">
      <span className="stamp-top">Needs</span>
      <span className="stamp-word">
        <span>{missing.length ? missing.slice(0, 2).join(' + ') : 'numbers'}</span>
      </span>
    </div>
  );
}
