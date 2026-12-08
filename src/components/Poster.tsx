import { useEffect, useMemo, useRef, useState } from 'react';
import { painter } from '../figure/stage';
import type { Exercise } from '../data/exercises';
import { lookKey, lookOf, useSettings } from '../state/settings';
import type { AvatarId } from '../figure/avatars';

const FRAMES = 8;

/**
 * A moving picture of an exercise: a still first, then a short flipbook painted from the 3D figure and looped
 * (or only on hover with motion='hover').
 * Painting is lazy (only when on screen) and shared through one offscreen renderer.
 */
export function Poster({ ex, size = 280, motion = 'loop', avatar, className, alt }: { ex: Exercise; size?: number; motion?: 'none' | 'hover' | 'loop'; avatar?: AvatarId; className?: string; alt?: string }) {
  const s = useSettings();
  const look = useMemo(() => ({ ...lookOf(s), ...(avatar ? { avatar, tone: '' } : {}) }), [s.avatar, s.tone, s.theme, s.accent, avatar]); // eslint-disable-line react-hooks/exhaustive-deps
  const lk = lookKey(look);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState('');
  const [frames, setFrames] = useState<string[]>([]);
  const [hover, setHover] = useState(false);
  const [f, setF] = useState(0);
  const wantMotion = !s.reduceMotion && (motion === 'loop' || (motion === 'hover' && hover));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setVisible(e[0]?.isIntersecting ?? false), { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let live = true;
    const u = ex.poster ?? 0.5;
    painter.paint(`${ex.id}|${lk}|${size}|p`, ex.anim, look, u, size, size, ex.primary).then((url) => live && setStill(url));
    return () => {
      live = false;
    };
  }, [visible, lk, ex, size]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setFrames([]);
  }, [lk]);

  useEffect(() => {
    if (!wantMotion || !visible || frames.length) return;
    let live = true;
    Promise.all(Array.from({ length: FRAMES }, (_, i) => painter.paint(`${ex.id}|${lk}|${size}|${i}`, ex.anim, look, i / FRAMES, size, size, ex.primary, false))).then((urls) => live && setFrames(urls));
    return () => {
      live = false;
    };
  }, [wantMotion, visible, lk, frames.length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!wantMotion || frames.length < FRAMES) return;
    const id = setInterval(() => setF((x) => (x + 1) % FRAMES), (ex.anim.cycle * 1000) / FRAMES);
    return () => clearInterval(id);
  }, [wantMotion, frames.length, ex.anim.cycle]);

  const src = wantMotion && frames.length === FRAMES ? frames[f] : still;
  return (
    <div ref={ref} className={`poster ${className ?? ''} ${src ? 'ready' : ''}`} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      {src ? <img src={src} alt={alt ?? ex.name} draggable={false} /> : <span className="poster-wait" />}
    </div>
  );
}
