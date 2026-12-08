import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

export interface MapNode {
  id: string;
  label: string;
  sub?: string;
  color?: string;
  /** Picture or custom content shown in the node bubble. */
  art?: ReactNode;
  href?: string;
  children?: MapNode[];
  kind?: 'root' | 'branch' | 'leaf' | 'pic';
}

interface Placed {
  node: MapNode;
  x: number;
  y: number;
  depth: number;
  angle: number;
  parent?: Placed;
}

const RING = [0, 190, 360, 520, 660, 790];

function weight(n: MapNode, open: Set<string>): number {
  if (!n.children?.length || !open.has(n.id)) return 1;
  return n.children.reduce((a, c) => a + weight(c, open), 0);
}

function layout(root: MapNode, open: Set<string>): Placed[] {
  const out: Placed[] = [];
  const walk = (n: MapNode, depth: number, a0: number, a1: number, parent?: Placed) => {
    const angle = (a0 + a1) / 2;
    const r = RING[Math.min(depth, RING.length - 1)];
    const p: Placed = { node: n, x: Math.cos(angle) * r, y: Math.sin(angle) * r * 0.82, depth, angle, parent };
    out.push(p);
    if (!n.children?.length || !open.has(n.id)) return;
    const total = n.children.reduce((a, c) => a + weight(c, open), 0);
    // children fan out within the parent's wedge (narrower near the root so siblings don't collide)
    const span = depth === 0 ? Math.PI * 2 : a1 - a0;
    let start = depth === 0 ? -Math.PI / 2 - Math.PI / n.children.length : a0;
    for (const c of n.children) {
      const w = (weight(c, open) / total) * span;
      walk(c, depth + 1, start, start + w, p);
      start += w;
    }
  };
  walk(root, 0, 0, Math.PI * 2);
  return out;
}

/**
 * A radial mind map that grows as you open branches. Nodes animate out from their parent; the view auto-fits,
 * and can be dragged and zoomed.
 */
export function MindMap({ root, initiallyOpen = [], height = '78vh', onOpenChange }: { root: MapNode; initiallyOpen?: string[]; height?: string; onOpenChange?: (open: Set<string>) => void }) {
  const [open, setOpen] = useState(() => new Set([root.id, ...initiallyOpen]));
  const placed = useMemo(() => layout(root, open), [root, open]);
  const view = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState({ x: 0, y: 0, z: 1 });
  const [userMoved, setUserMoved] = useState(false);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(null);

  useEffect(() => onOpenChange?.(open), [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const fit = () => {
    const el = view.current;
    if (!el) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of placed) {
      minX = Math.min(minX, p.x - 90);
      maxX = Math.max(maxX, p.x + 90);
      minY = Math.min(minY, p.y - 70);
      maxY = Math.max(maxY, p.y + 80);
    }
    const w = el.clientWidth;
    const h = el.clientHeight;
    const z = Math.min(1.15, (w - 30) / (maxX - minX), (h - 30) / (maxY - minY));
    setCam({ x: -(minX + maxX) / 2, y: -(minY + maxY) / 2, z: Math.max(0.28, z) });
  };
  useLayoutEffect(() => {
    if (!userMoved) fit();
  }, [placed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const ro = new ResizeObserver(() => !userMoved && fit());
    if (view.current) ro.observe(view.current);
    return () => ro.disconnect();
  });

  const toggle = (n: MapNode) => {
    if (!n.children?.length) return;
    setUserMoved(false);
    setOpen((o) => {
      const next = new Set(o);
      if (next.has(n.id)) {
        // closing also folds everything beneath
        const fold = (m: MapNode) => {
          next.delete(m.id);
          m.children?.forEach(fold);
        };
        fold(n);
        if (n.id === root.id) next.add(root.id);
      } else next.add(n.id);
      return next;
    });
  };
  const all = () => {
    const ids = new Set<string>();
    const walk = (n: MapNode, d: number) => {
      if (n.children?.length && d < 3) {
        ids.add(n.id);
        n.children.forEach((c) => walk(c, d + 1));
      }
    };
    walk(root, 0);
    setUserMoved(false);
    setOpen(ids);
  };

  return (
    <div className="mindmap" style={{ height }}>
      <div className="mm-tools">
        <button className="chip" onClick={all}>
          Grow all
        </button>
        <button className="chip" onClick={() => { setUserMoved(false); setOpen(new Set([root.id])); }}>
          Fold
        </button>
        <button className="icon-btn sm" onClick={() => { setUserMoved(true); setCam((c) => ({ ...c, z: Math.min(2.5, c.z * 1.25) })); }} aria-label="Zoom in">
          <Icon name="plus" size={16} />
        </button>
        <button className="icon-btn sm" onClick={() => { setUserMoved(true); setCam((c) => ({ ...c, z: Math.max(0.2, c.z / 1.25) })); }} aria-label="Zoom out">
          <Icon name="minus" size={16} />
        </button>
        <button className="icon-btn sm" onClick={() => { setUserMoved(false); fit(); }} aria-label="Fit to screen">
          <Icon name="fullscreen" size={16} />
        </button>
      </div>
      <div
        ref={view}
        className="mm-view"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button,a')) return;
          drag.current = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          setUserMoved(true);
          setCam((c) => ({ ...c, x: d.cx + (e.clientX - d.x) / c.z, y: d.cy + (e.clientY - d.y) / c.z }));
        }}
        onPointerUp={() => (drag.current = null)}
        onWheel={(e) => {
          if (!e.ctrlKey && !e.metaKey) return;
          e.preventDefault();
          setUserMoved(true);
          setCam((c) => ({ ...c, z: Math.max(0.2, Math.min(2.5, c.z * (e.deltaY < 0 ? 1.1 : 0.9))) }));
        }}
      >
        <div className="mm-world" style={{ transform: `scale(${cam.z}) translate(${cam.x}px, ${cam.y}px)` }}>
          <svg className="mm-links" width="1" height="1" overflow="visible" aria-hidden="true">
            {placed.map((p) => {
              if (!p.parent) return null;
              const q = p.parent;
              const mr = (RING[Math.min(q.depth, RING.length - 1)] + RING[Math.min(p.depth, RING.length - 1)]) / 2;
              const cx = Math.cos(p.angle) * mr;
              const cy = Math.sin(p.angle) * mr * 0.82;
              return <path key={p.node.id} className="mm-link" d={`M${q.x} ${q.y} Q ${cx} ${cy} ${p.x} ${p.y}`} stroke={p.node.color ?? q.node.color ?? 'var(--line2)'} pathLength={1} />;
            })}
          </svg>
          {placed.map((p) => {
            const n = p.node;
            const kind = n.kind ?? (p.depth === 0 ? 'root' : n.art ? 'pic' : n.children?.length ? 'branch' : 'leaf');
            const isOpen = open.has(n.id);
            const dx = p.parent ? p.parent.x - p.x : 0;
            const dy = p.parent ? p.parent.y - p.y : 0;
            const content = (
              <>
                {n.art && <span className="mm-art">{n.art}</span>}
                <span className="mm-label">{n.label}</span>
                {n.sub && <span className="mm-sub num">{n.sub}</span>}
                {n.children?.length ? <span className="mm-more" aria-hidden="true">{isOpen ? '−' : n.children.length}</span> : null}
              </>
            );
            const style = { left: p.x, top: p.y, ['--c' as string]: n.color ?? 'var(--accent)', ['--dx' as string]: `${dx}px`, ['--dy' as string]: `${dy}px` };
            return (
              <div key={n.id} className={`mm-node ${kind} depth-${p.depth} ${isOpen ? 'open' : ''}`} style={style}>
                {n.children?.length ? (
                  <button type="button" onClick={() => toggle(n)} aria-expanded={isOpen}>
                    {content}
                  </button>
                ) : n.href ? (
                  <a href={n.href}>{content}</a>
                ) : (
                  <div className="mm-static">{content}</div>
                )}
                {n.children?.length && n.href ? (
                  <a className="mm-go" href={n.href} aria-label={`Open ${n.label}`}>
                    <Icon name="right" size={12} />
                  </a>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <p className="mm-hint small muted">Tap a bubble to grow it · drag to pan · ⌘/Ctrl + scroll to zoom</p>
    </div>
  );
}
