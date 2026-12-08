import { useEffect, useMemo, useRef, useState } from 'react';
import { Stage, type HotspotHandlers } from '../figure/stage';
import type { Anim } from '../figure/pose';
import type { Region } from '../data/regions';
import { lookOf, useSettings } from '../state/settings';

export interface FigureProps {
  anim: Anim;
  highlight?: Region[];
  secondary?: Region[];
  playing?: boolean;
  tempo?: number;
  mirrored?: boolean;
  interactive?: boolean;
  autoRotate?: boolean;
  zoom?: number;
  intensity?: number;
  /** External clock (seconds); the figure follows it instead of its own. */
  clock?: (() => number) | null;
  hotspots?: HotspotHandlers;
  className?: string;
  label?: string;
  /** Blend pose and glide the camera when the animation changes (session playback). */
  smooth?: boolean;
  /** Changing this flows the figure back to the start of the movement (a new set or step). */
  restartKey?: string | number;
}

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
const HAS_GL = typeof document !== 'undefined' && webglOK();

export function Figure(p: FigureProps) {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const s = useSettings();
  const look = useMemo(() => lookOf(s), [s.avatar, s.tone, s.theme, s.accent]); // eslint-disable-line react-hooks/exhaustive-deps
  const [failed, setFailed] = useState(!HAS_GL);

  useEffect(() => {
    if (!ref.current || failed) return;
    try {
      const st = new Stage(ref.current, look, p.anim, { interactive: p.interactive, autoRotate: p.autoRotate, zoom: p.zoom });
      stage.current = st;
      return () => {
        st.dispose();
        stage.current = null;
      };
    } catch {
      setFailed(true);
    }
  }, [failed]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => stage.current?.setLook(look), [look]);
  const prevAnim = useRef(p.anim);
  useEffect(() => {
    const st = stage.current;
    if (!st) return;
    if (prevAnim.current !== p.anim) {
      prevAnim.current = p.anim;
      st.setAnim(p.anim, true, !!p.smooth);
    } else if (p.restartKey !== undefined) st.world.setAnim(p.anim, 450);
    if (p.highlight) st.world.setHighlight(p.highlight, p.secondary ?? []);
  }, [p.anim, p.restartKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (p.highlight && (!p.hotspots || !p.hotspots.active)) stage.current?.world.setHighlight(p.highlight, p.secondary ?? []);
  }, [p.highlight?.join(), p.secondary?.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const st = stage.current;
    if (!st) return;
    st.setPlaying(p.playing !== false);
  }, [p.playing]);
  useEffect(() => {
    if (stage.current) stage.current.tempo = p.tempo ?? 1;
  }, [p.tempo]);
  useEffect(() => {
    if (stage.current) stage.current.mirrored = !!p.mirrored;
  }, [p.mirrored]);
  useEffect(() => {
    if (stage.current) stage.current.intensity = p.intensity ?? 1;
  }, [p.intensity]);
  useEffect(() => {
    if (stage.current) stage.current.clock = p.clock ?? null;
  }, [p.clock]);
  useEffect(() => {
    if (stage.current && p.hotspots) stage.current.enableHotspots(p.hotspots);
  }, [p.hotspots]);
  useEffect(() => {
    if (stage.current?.controls) stage.current.controls.autoRotate = !!p.autoRotate;
  }, [p.autoRotate]);

  return (
    <div ref={ref} className={`figure ${p.className ?? ''}`} role="img" aria-label={p.label ?? 'Animated figure demonstrating the movement'}>
      {failed && <div className="figure-fallback">3D needs WebGL, which this browser has turned off.</div>}
    </div>
  );
}
