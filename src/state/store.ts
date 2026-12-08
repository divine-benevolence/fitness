import { useSyncExternalStore } from 'react';

/** A tiny persisted store: state lives in memory, is mirrored to localStorage, and React subscribes with useSyncExternalStore. */
export interface Store<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(fn: () => void): () => void;
  use(): T;
  reset(): void;
}

const PREFIX = 'ojas:';

function load<T>(key: string, initial: T, merge?: (saved: T, initial: T) => T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return initial;
    const saved = JSON.parse(raw) as T;
    return merge ? merge(saved, initial) : saved;
  } catch {
    return initial;
  }
}

export function createStore<T>(key: string, initial: T, merge?: (saved: T, initial: T) => T): Store<T> {
  let state = load(key, initial, merge);
  const subs = new Set<() => void>();
  const store: Store<T> = {
    get: () => state,
    set(next) {
      state = typeof next === 'function' ? (next as (p: T) => T)(state) : next;
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(state));
      } catch {
        /* storage full or blocked: keep working in memory */
      }
      subs.forEach((f) => f());
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    use() {
      return useSyncExternalStore(store.subscribe, store.get, store.get);
    },
    reset() {
      store.set(initial);
    },
  };
  // keep tabs in sync
  window.addEventListener('storage', (e) => {
    if (e.key !== PREFIX + key) return;
    state = load(key, initial, merge);
    subs.forEach((f) => f());
  });
  return store;
}

export function exportAll(): string {
  const out: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (k.startsWith(PREFIX)) out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)!);
  }
  return JSON.stringify({ app: 'ojas', version: 1, saved: new Date().toISOString(), data: out }, null, 2);
}

export function importAll(json: string) {
  const parsed = JSON.parse(json) as { app?: string; data?: Record<string, unknown> };
  if (parsed.app !== 'ojas' || !parsed.data) throw new Error('This file is not an Ojas backup.');
  for (const [k, v] of Object.entries(parsed.data)) localStorage.setItem(PREFIX + k, JSON.stringify(v));
  location.reload();
}
