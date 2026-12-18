'use client';

import { useSyncExternalStore } from 'react';
import { TODAY } from './format';
import { SEED } from './seed';
import { scope } from './access';
import type { Role, State } from './types';

const KEY = 'obl-dashboard-v1';
let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const saved = localStorage.getItem(KEY);
    state = saved ? (JSON.parse(saved) as State) : SEED;
  } catch {
    state = SEED; // penyimpanan diblokir atau isinya rusak
  }
  return state;
}
function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // mode privat: perubahan bertahan selama tab terbuka
  }
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) { state = null; l(); }
  };
  listeners.add(l);
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage); };
}

const clock = () => `${TODAY} ${new Date().toTimeString().slice(0, 5).replace(':', '.')}`;

/** Ubah state lalu catat satu baris di log aktivitas. `fn` mengembalikan teks lognya. */
export function update(fn: (draft: State) => string, target: { coll?: string; row?: string } = {}) {
  const draft = structuredClone(load());
  const text = fn(draft);
  draft.log.unshift({ at: clock(), role: draft.role ?? 'admin', text, ...target });
  commit(draft);
}
export const setRole = (role: Role | null) => commit({ ...load(), role });
export const resetDemo = () => commit({ ...SEED, role: load().role });

export const newId = (prefix: string) => prefix + Date.now().toString(36).toUpperCase();

const noop = () => () => {};

export function useStore() {
  const current = useSyncExternalStore(subscribe, load, () => SEED);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const role = current.role ?? 'admin';
  return { state: current, ready, role, all: current.data, data: scope(current.data, role) };
}
