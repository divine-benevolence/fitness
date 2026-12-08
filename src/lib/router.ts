import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/**
 * Hash routing (#move, #ex-push-up, #n-iron …) — works on GitHub Pages and any static host with no server rewrites.
 */
export interface Route {
  name: string;
  arg: string;
  query: URLSearchParams;
}

const PREFIXES = ['ex', 'program', 'n', 'play', 'builder', 'region'];

export function parse(hash = location.hash): Route {
  const raw = decodeURIComponent(hash.replace(/^#\/?/, ''));
  const [path, qs = ''] = raw.split('?');
  const query = new URLSearchParams(qs);
  if (!path) return { name: 'today', arg: '', query };
  const dash = path.indexOf('-');
  if (dash > 0) {
    const p = path.slice(0, dash);
    if (PREFIXES.includes(p)) return { name: p, arg: path.slice(dash + 1), query };
  }
  return { name: path, arg: '', query };
}

type VT = { startViewTransition?: (cb: () => void) => unknown };

let listeners: ((r: Route) => void)[] = [];
let current = parse();

function onHash() {
  const next = parse();
  const sameName = next.name === current.name && next.arg === current.arg;
  current = next;
  const apply = () => listeners.forEach((f) => f(next));
  const doc = document as unknown as VT;
  const reduce = document.documentElement.dataset.motion === 'reduced';
  if (!sameName && doc.startViewTransition && !reduce) {
    doc.startViewTransition(() => flushSync(apply));
  } else apply();
  if (!sameName) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}
window.addEventListener('hashchange', onHash);

export function useRoute() {
  const [r, setR] = useState(current);
  useEffect(() => {
    listeners.push(setR);
    return () => {
      listeners = listeners.filter((f) => f !== setR);
    };
  }, []);
  return r;
}

export function go(hash: string) {
  const h = hash.startsWith('#') ? hash : '#' + hash;
  if (location.hash === h) return;
  location.hash = h;
}

export const href = (h: string) => (h.startsWith('#') ? h : '#' + h);
