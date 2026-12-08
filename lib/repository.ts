'use client';

import { useSyncExternalStore } from 'react';
import { createSeed } from './seed';
import type { DemoState } from './types';

export interface MarketplaceRepository {
  getSnapshot(): DemoState;
  subscribe(listener: () => void): () => void;
  transact<T>(update: (draft: DemoState) => T): T;
  reset(): void;
}

const storageKey = 'nearmaxx-demo-v1';
const initial = createSeed();
const listeners = new Set<() => void>();
let snapshot = initial;
let rawSnapshot: string | null | undefined;
let memoryOnly = false;

function read() {
  if (typeof window === 'undefined' || memoryOnly) return snapshot;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    memoryOnly = true;
    return snapshot;
  }
  if (raw === rawSnapshot) return snapshot;
  rawSnapshot = raw;
  try {
    const parsed: DemoState | null = raw ? JSON.parse(raw) : null;
    snapshot =
      parsed?.professionals?.length &&
      parsed.customers?.length &&
      parsed.settings
        ? parsed
        : initial;
  } catch {
    snapshot = initial;
  }
  return snapshot;
}

function write(next: DemoState) {
  if (!memoryOnly) {
    try {
      const raw = JSON.stringify(next);
      window.localStorage.setItem(storageKey, raw);
      rawSnapshot = raw;
    } catch (error) {
      if (
        rawSnapshot &&
        error instanceof DOMException &&
        error.name === 'QuotaExceededError'
      ) {
        throw Error(
          'Browser demo storage is full. Remove a sample photo or reset the demo.',
        );
      }
      memoryOnly = true;
    }
  }
  snapshot = next;
  listeners.forEach((listener) => listener());
}
function onStorage(event: StorageEvent) {
  if (event.key !== storageKey && event.key !== null) return;
  read();
  listeners.forEach((listener) => listener());
}
export const repository: MarketplaceRepository = {
  getSnapshot: read,
  subscribe(listener) {
    if (!listeners.size) window.addEventListener('storage', onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener('storage', onStorage);
    };
  },
  transact(update) {
    const draft = structuredClone(read());
    const result = update(draft);
    write(draft);
    return result;
  },
  reset() {
    write(createSeed());
  },
};
export const useDemo = () =>
  useSyncExternalStore(
    repository.subscribe,
    repository.getSnapshot,
    () => initial,
  );
