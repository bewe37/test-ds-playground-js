'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { seed, slug } from './datasetsSeed';

/** @typedef {import('./datasetsSeed').Dataset} Dataset */

// The app's datasets, kept in the browser for now: the list reads them, the Settings page changes
// them, and both see each change at once. Seeded with sample data on every load; a real backend
// would replace the functions below one for one. Figma: Datasets list (Code-V1 166:19176) and
// Dataset Settings (166:19490).

let datasets = seed;
const listeners = new Set();
const set = (next) => {
  datasets = next;
  listeners.forEach((listener) => listener());
};
const today = () => new Date().toISOString().slice(0, 10);

export const datasetStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** @returns {import('./datasetsSeed').Dataset[]} Most recently updated first. */
  getAll: () => datasets,
  /** @returns {import('./datasetsSeed').Dataset | undefined} */
  get: (id) => datasets.find((d) => d.id === id),
  /**
   * Changes one dataset, which then counts as updated today and moves to the top of the list.
   * @param {string} id
   * @param {Partial<Dataset> | ((dataset: Dataset) => Partial<Dataset>)} change
   */
  update(id, change) {
    const current = datasetStore.get(id);
    if (!current) return;
    const next = { ...current, ...(typeof change === 'function' ? change(current) : change), updated: today() };
    set([next, ...datasets.filter((d) => d.id !== id)]);
  },
  /** A new dataset, at the top of the list. @param {Dataset} dataset */
  add(dataset) {
    set([dataset, ...datasets]);
  },
  remove(id) {
    set(datasets.filter((d) => d.id !== id));
  },
  /** A copy named "… (copy)", at the top of the list. @returns {import('./datasetsSeed').Dataset | undefined} */
  duplicate(id) {
    const source = datasetStore.get(id);
    if (!source) return undefined;
    const name = `${source.name} (copy)`;
    let copyId = slug(name);
    for (let n = 2; datasetStore.get(copyId); n++) copyId = `${slug(name)}-${n}`;
    const copy = { ...structuredClone(source), id: copyId, name, updated: today() };
    set([copy, ...datasets]);
    return copy;
  },
};

/** Every dataset, kept current. The server (and the first render) sees the sample data. */
export function useDatasets() {
  return useSyncExternalStore(datasetStore.subscribe, datasetStore.getAll, () => seed);
}

/** @returns {import('./datasetsSeed').Dataset | undefined} */
export function useDataset(id) {
  return useDatasets().find((d) => d.id === id);
}

// A message for whichever page opens next (a toast raised just before navigating would go with the
// page that raised it): "Duplicated as …" on the copy's Settings, "… deleted" back on the list.
let notice = null;

/** Leaves a success message for the next page to show. */
export function notifyNextPage(text) {
  notice = text;
}

/** Shows the message left for this page, if any, once it's open. @param {import('antd/es/message/interface').MessageInstance} toast */
export function useNotice(toast) {
  useEffect(() => {
    if (!notice) return;
    toast.success(notice);
    notice = null;
  }, [toast]);
}
