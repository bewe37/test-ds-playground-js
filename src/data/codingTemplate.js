'use client';

import { useSyncExternalStore } from 'react';

// A coding template: the coding page's workspace. It has pages (tabs across the top), and each page is a
// grid of blocks (widgets): 12 columns across and 12 rows down, sharing the page's width and height, so
// it never scrolls. Each block has a place on it (`x`, `y`) and a size (`w` columns, `h` rows), all
// snapped to the grid; each fills its place (a list scrolls inside, a video letterboxes). Blocks never
// overlap: they stay where they're put, pushed down only by what would overlap them, and give up rows
// when there aren't enough (see `compact` and `fit`). The match's timeline runs along the bottom of every
// page, so it isn't a block. Blocks come in kinds:
// - Video: the match, from one angle. A page can have several, one per angle; they play together.
// - Events: the events coded so far, as a table: a column for each tag type and state.
// - Codes: buttons from a code set; pressing one records an event at the playhead. Under them, how the
//   event picked turned out, from its code's outcomes (a pass: Complete, Intercepted…): one block for the
//   code and its result, as they're coded one after the other.
// - Tags: the tags of the one tag type it's set to show (players, or teams), to add to an event.
// - Location: a field to tap where an event happened (or drag where it went, from and to).
// - Matrix: how many events of each code there are, by a tag type or a state.
// Across every page, the template also has:
// - States: what holds until it changes, like the period. One option of each is on at a time, picked in
//   the page's bar, and every event takes them.
// - Keys: the keyboard key that presses a code or a tag's button, on any page that shows it; and the keys
//   for outcomes, by place (the first outcome of any code, the second…), so a success is always the same key.
// It lives here for now, in the browser, seeded on every load.

/**
 * @typedef {{ id: string, name: string, x: number, y: number, w: number, h: number }} Placed
 * @typedef {Placed & { kind: 'video', angle: 'wide' | 'tight' }} VideoBlock
 * @typedef {Placed & { kind: 'events' }} EventsBlock
 * @typedef {Placed & { kind: 'codes', codeSetId: string, codeIds: string[] | null }} CodesBlock
 *   `codeIds`: the codes shown, in the set's order (null: all of them).
 * @typedef {Placed & { kind: 'tags', tagTypeId: string | null }} TagsBlock The one tag type it shows (Players, or Teams): a
 *   block for each, and no type in two blocks on a page.
 * @typedef {Placed & { kind: 'location' }} LocationBlock On the dataset's field.
 * @typedef {Placed & { kind: 'matrix', by: string }} MatrixBlock `by`: what its columns are, `tag:<type id>`, `state:<state id>`
 *   or `outcome`.
 * @typedef {VideoBlock | EventsBlock | CodesBlock | TagsBlock | LocationBlock | MatrixBlock} Block
 * @typedef {{ id: string, name: string, blocks: Block[] }} Page
 * @typedef {{ id: string, name: string, options: string[] }} State Like the period: one of its options at a time.
 * @typedef {{ name: string, states: State[], keys: Record<string, string>, pages: Page[] }} Template
 *   `keys`: a key for a button, by what it presses: `code:<code id>`, `tag:<tag id>`, or `outcome:<place>` (0 for the first).
 * @typedef {{ id: string, x: number, y: number, w: number, h: number }} Rect A block's place, its height in rows.
 */

/** The grid: 12 columns and 12 rows, sharing the page; the gap between blocks, both ways. */
export const COLUMNS = 12;
export const ROWS = 12;
export const GAP = 12;
/** The smallest a block can be: columns across, rows down. */
export const MIN_W = 2;
export const MIN_H = 2;

/** How many outcomes have a key of their own: a code's first four. */
export const OUTCOME_KEYS = 4;

/**
 * Kinds of block put away for now: + Block doesn't offer them, and no page starts with one. The Matrix,
 * until it works on its own: picking a count only narrows an Events block, so without one it does nothing.
 */
export const hiddenBlockKinds = ['matrix'];

/** The kinds of block, as + Block offers them. */
export const blockKinds = [
  // Each description one short line, in the same shape: what the block is, in a few words.
  { kind: 'video', name: 'Video', description: 'The match from one camera angle.' },
  { kind: 'events', name: 'Events', description: 'Every event coded, with its tags.' },
  { kind: 'codes', name: 'Codes', description: 'Buttons that record an event.' },
  { kind: 'tags', name: 'Tags', description: 'Players or teams to add to an event.' },
  { kind: 'location', name: 'Location', description: 'Where on the field it happened.' },
  { kind: 'matrix', name: 'Matrix', description: 'Counts of each code by tag or state.' },
].filter((k) => !hiddenBlockKinds.includes(k.kind));

/**
 * Keys the player's bar already answers to (play, frames, zoom, clips, sound, fullscreen), so a button
 * can't have them. Lowercase, as keys are kept.
 */
export const playerKeys = ['i', 'o', 'q', 'c', 'm', 'f'];
/** Whether a key can press a button: a letter or a digit the player doesn't use. */
export const canBeKey = (key) => /^[a-z0-9]$/.test(key) && !playerKeys.includes(key);

/** Whether two rects share any cell. */
export const overlaps = (a, b) => a.id !== b.id && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where the blocks go: each where it was put, in order from the top (then the left), unless it would
 * overlap one already placed; then it's pushed down below it. Nothing floats up: a block stays where it
 * is until it's moved, so one made smaller keeps the edge that wasn't dragged. (Only a block that grows
 * by itself, as tall as its content, or a swap, ever pushes another.)
 * @param {Rect[]} rects @returns {Map<string, Rect>}
 */
export function compact(rects) {
  const placed = [];
  for (const r of [...rects].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const at = { ...r, y: Math.max(0, r.y) };
    while (placed.some((p) => overlaps(at, p))) at.y++;
    placed.push(at);
  }
  return new Map(placed.map((r) => [r.id, r]));
}

/**
 * The places, kept inside the page's 12 rows whatever's stored: a block that would reach past the last
 * row gives up rows (down to MIN_H), then moves up. Moves, swaps, resizes and new blocks all keep within
 * the page themselves; this is the backstop, so the grid can never grow rows (and squash the rest).
 * @param {Rect[]} rects @returns {Map<string, Rect>}
 */
export function fit(rects) {
  const placed = compact(rects);
  for (const [id, r] of placed) {
    if (r.y + r.h <= ROWS) continue;
    const h = Math.max(MIN_H, ROWS - r.y);
    placed.set(id, { ...r, h, y: Math.min(r.y, ROWS - h) });
  }
  return placed;
}

/** The highest free place a block of this size fits, the leftmost of those; null if there's none. @param {Rect[]} rects */
export function findSpot(rects, w, h) {
  for (let y = 0; y + h <= ROWS; y++) {
    for (let x = 0; x <= COLUMNS - w; x++) {
      if (!rects.some((r) => overlaps({ id: '', x, y, w, h }, r))) return { x, y };
    }
  }
  return null;
}

/**
 * Where a new block goes, always on the page: a free place at its own size; else the biggest smaller size
 * (down to MIN_W × MIN_H) with a free place; else room made under the tallest block that can spare it, its
 * bottom rows given to the new one, across its width. Null only when no block can spare any.
 * @param {Rect[]} rects @returns {{ x: number, y: number, w: number, h: number, shrink?: { id: string, h: number } } | null}
 */
export function placeNew(rects, w, h) {
  const sizes = [];
  for (let hh = h; hh >= MIN_H; hh--) for (let ww = w; ww >= MIN_W; ww--) sizes.push({ w: ww, h: hh });
  sizes.sort((a, b) => b.w * b.h - a.w * a.h);
  for (const size of sizes) {
    const spot = findSpot(rects, size.w, size.h);
    if (spot) return { ...spot, ...size };
  }
  const tallest = [...rects].filter((r) => r.h >= MIN_H * 2).sort((a, b) => b.h - a.h)[0];
  if (!tallest) return null;
  const take = Math.min(h, tallest.h - MIN_H);
  return { x: tallest.x, y: tallest.y + tallest.h - take, w: tallest.w, h: take, shrink: { id: tallest.id, h: tallest.h - take } };
}

let nextId = 0;
const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${nextId++}`;

/** A new block of a kind, as it starts: its own name and a size that suits it (its place comes later). */
export function newBlock(kind) {
  const id = newId('b');
  if (kind === 'video') return { id, kind, name: 'Video', angle: 'wide', w: 6, h: 6 };
  if (kind === 'events') return { id, kind, name: 'Events', w: 6, h: 4 };
  if (kind === 'codes') return { id, kind, name: 'Codes', codeSetId: 'cs-3', codeIds: null, w: 4, h: 5 };
  if (kind === 'location') return { id, kind, name: 'Location', w: 4, h: 4 };
  if (kind === 'matrix') return { id, kind, name: 'Matrix', by: 'tag:player', w: 6, h: 4 };
  return { id, kind: 'tags', name: 'Tags', tagTypeId: null, w: 4, h: 6 };
}

// The Attacking Actions codes (cs-3) on 1 to 9 and 0, as a keypad.
const codeKeys = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`code:c-3-${i}`, String((i + 1) % 10)]));

/** @type {Template} */
const seed = {
  name: 'Rugby Match Analysis',
  states: [{ id: 's-period', name: 'Period', options: ['1st half', '2nd half', 'Extra time'] }],
  // Outcomes on the home row, under the left hand: the first (a success, as codes list them) on A.
  keys: { ...codeKeys, 'tag:team-1': 'z', 'tag:team-2': 'x', 'outcome:0': 'a', 'outcome:1': 's', 'outcome:2': 'd', 'outcome:3': 'g' },
  pages: [
    {
      id: 'p-main',
      name: 'Main',
      // Three columns, in the order an event is coded, left to right: the video and its events; the code
      // and how it turned out (one block: the codes four across, their outcomes under them) over where it
      // happened; then who, the whole squad down the side.
      blocks: [
        { id: 'b-video', kind: 'video', name: 'Wide', angle: 'wide', x: 0, y: 0, w: 5, h: 7 },
        { id: 'b-events', kind: 'events', name: 'Events', x: 0, y: 7, w: 5, h: 5 },
        { id: 'b-codes', kind: 'codes', name: 'Codes', codeSetId: 'cs-3', codeIds: null, x: 5, y: 0, w: 4, h: 5 },
        { id: 'b-pitch', kind: 'location', name: 'Where', x: 5, y: 5, w: 4, h: 7 },
        { id: 'b-tags', kind: 'tags', name: 'Players', tagTypeId: 'player', x: 9, y: 0, w: 3, h: 12 },
      ],
    },
    {
      id: 'p-angles',
      name: 'Angles',
      blocks: [
        { id: 'b-wide', kind: 'video', name: 'Wide', angle: 'wide', x: 0, y: 0, w: 6, h: 7 },
        { id: 'b-tight', kind: 'video', name: 'Tight', angle: 'tight', x: 6, y: 0, w: 6, h: 7 },
        { id: 'b-events-2', kind: 'events', name: 'Events', x: 0, y: 7, w: 6, h: 5 },
        { id: 'b-location', kind: 'location', name: 'Location', x: 6, y: 7, w: 6, h: 5 },
      ],
    },
    {
      id: 'p-review',
      name: 'Review',
      // The video and the events side by side, each the page's full height. (With the Matrix back, it went
      // under the video: { id: 'b-matrix', kind: 'matrix', name: 'By player', by: 'tag:player', x: 0, y: 6, w: 5, h: 6 }.)
      blocks: [
        { id: 'b-video-3', kind: 'video', name: 'Wide', angle: 'wide', x: 0, y: 0, w: 7, h: 12 },
        { id: 'b-events-3', kind: 'events', name: 'Events', x: 7, y: 0, w: 5, h: 12 },
      ],
    },
  ],
};

let template = seed;
const listeners = new Set();
const set = (next) => {
  template = next;
  listeners.forEach((l) => l());
};
/** Changes one page's blocks. */
const changeBlocks = (pageId, change) => set({ ...template, pages: template.pages.map((p) => (p.id === pageId ? { ...p, blocks: change(p.blocks) } : p)) });
const changeBlock = (pageId, id, part) => changeBlocks(pageId, (blocks) => blocks.map((b) => (b.id === id ? { ...b, ...part } : b)));

export const templateStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: () => template,

  /** @param {State[]} states */
  setStates: (states) => set({ ...template, states }),
  newStateId: () => newId('s'),
  /**
   * Gives a button a key (taking it from any other button that had it), or none.
   * @param {string} target `code:<id>` or `tag:<id>`. @param {string | null} key
   */
  setKey(target, key) {
    const keys = Object.fromEntries(Object.entries(template.keys).filter(([t, k]) => t !== target && k !== key));
    set({ ...template, keys: key ? { ...keys, [target]: key } : keys });
  },

  /** A new, empty page at the end. @returns {Page} */
  addPage(name) {
    const page = { id: newId('p'), name, blocks: [] };
    set({ ...template, pages: [...template.pages, page] });
    return page;
  },
  renamePage: (id, name) => set({ ...template, pages: template.pages.map((p) => (p.id === id ? { ...p, name } : p)) }),
  /** A copy of a page, blocks and all, right after it. @returns {Page} */
  duplicatePage(id) {
    const at = template.pages.findIndex((p) => p.id === id);
    const page = template.pages[at];
    const copy = { id: newId('p'), name: `${page.name} (copy)`, blocks: page.blocks.map((b) => ({ ...b, id: newId('b') })) };
    set({ ...template, pages: template.pages.toSpliced(at + 1, 0, copy) });
    return copy;
  },
  removePage: (id) => set({ ...template, pages: template.pages.filter((p) => p.id !== id) }),

  /** @param {string} pageId @param {string} id @param {Partial<Block>} part */
  updateBlock: changeBlock,
  /**
   * A block shows something else: it starts over as a new block of that kind (its name and settings), but
   * keeps its place, its size and its id (so its settings stay open on it).
   */
  changeKind: (pageId, id, kind) =>
    changeBlocks(pageId, (blocks) => blocks.map((b) => (b.id === id ? { ...newBlock(kind), id: b.id, x: b.x, y: b.y, w: b.w, h: b.h } : b))),
  removeBlock: (pageId, id) => changeBlocks(pageId, (blocks) => blocks.filter((b) => b.id !== id)),
  /** Adds a block of a kind to a page, at a place and size (see placeNew), making room if it says to. @returns {Block} */
  addBlock(pageId, kind, { x, y, w, h, shrink }) {
    const block = { ...newBlock(kind), x, y, w, h };
    changeBlocks(pageId, (blocks) => [...blocks.map((b) => (b.id === shrink?.id ? { ...b, h: shrink.h } : b)), block]);
    return block;
  },
  /** Moves a block to a place, keeping its size. */
  moveBlock: (pageId, id, x, y) => changeBlock(pageId, id, { x, y }),
  /**
   * Two blocks trade places: each takes the other's slot, place and size (where they are on the page),
   * so nothing else has to move. @param {Rect} one @param {Rect} two
   */
  swapBlocks(pageId, one, two) {
    const slot = ({ x, y, w, h }) => ({ x, y, w, h });
    changeBlocks(pageId, (blocks) => blocks.map((b) => (b.id === one.id ? { ...b, ...slot(two) } : b.id === two.id ? { ...b, ...slot(one) } : b)));
  },
  /** Sets a block's place and size. */
  resizeBlock: (pageId, id, { x, y, w, h }) => changeBlock(pageId, id, { x, y, w, h }),
};

/** The template, kept current. */
export const useTemplate = () => useSyncExternalStore(templateStore.subscribe, templateStore.get, () => seed);
