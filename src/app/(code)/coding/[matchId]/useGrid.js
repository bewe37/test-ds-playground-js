'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { COLUMNS, GAP, MIN_H, MIN_W, ROWS, overlaps } from '../../../../data/codingTemplate';

// Moving and resizing the coding page's blocks, on its grid (12 columns by 12 rows, sharing the page), no mode needed:
// - A block's header picks it up (past a few px, so a click is still a click). It stays where it is,
//   dimmed, while an outline shows where it'd go: over another block, that block's marked to swap with;
//   elsewhere, the place it'd snap to, in red with "No room" where it would overlap another. Let go, and
//   it goes there (or, with no room, stays).
// - A corner resizes it, a column and a row at a time, from that corner (the opposite one stays put), up
//   to its neighbours.
//   Pulled up or down, a block that was as tall as its content keeps the height it's given.
// The others make way as it goes, gliding to their new places (FLIP: they start where they were and ease
// to where the grid now puts them). Blocks are found by their data-block-id, measured against the grid.

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
// How far the pointer moves, held on a header, before the block's picked up.
const PICK_UP = 4;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
// Things in a header that are pressed, not dragged. (Its title is both: pressed, it opens the settings; dragged, it moves the block.)
const PRESSABLE = 'button:not(.coding-widget-title), a, input, textarea, .ant-select, [role="slider"]';

/**
 * @param {import('react').RefObject<HTMLElement>} gridRef
 * @param {{
 *   rects: Map<string, import('../../../../data/codingTemplate').Rect>,
 *   onMove: (id: string, x: number, y: number) => void,
 *   onSwap: (one: import('../../../../data/codingTemplate').Rect, two: import('../../../../data/codingTemplate').Rect) => void,
 *   onResize: (id: string, rect: { x: number, y: number, w: number, h: number }) => void,
 * }} options
 */
export function useGrid(gridRef, { rects, onMove, onSwap, onResize }) {
  // The block in hand and where it'd go (a place, and the block it'd swap with, if any); the one being resized.
  const [moving, setMoving] = useState(/** @type {{ id: string, place: object | null } | null} */ (null));
  const [resizingId, setResizingId] = useState(null);
  const drag = useRef(null);
  // Where each block was on screen just before the grid changed, to glide from.
  const before = useRef(null);
  const latest = useRef({ rects, onMove, onSwap, onResize });
  // Set as a drag ends, for the click that follows it (on the title, say) to be swallowed.
  const dragged = useRef(false);

  /** The grid's measures: where its first cell starts on screen, and a column's step across and a row's down. */
  const metrics = () => {
    const grid = gridRef.current;
    const box = grid.getBoundingClientRect();
    const style = getComputedStyle(grid);
    const padLeft = parseFloat(style.paddingLeft);
    const padTop = parseFloat(style.paddingTop);
    const width = grid.clientWidth - padLeft - parseFloat(style.paddingRight);
    const height = grid.clientHeight - padTop - parseFloat(style.paddingBottom);
    return { left: box.left + padLeft, top: box.top + padTop, step: (width + GAP) / COLUMNS, row: (height + GAP) / ROWS };
  };
  /** Every block's place on screen now, against the grid, to glide from. */
  const snapshot = (except) => {
    const grid = gridRef.current;
    const box = grid.getBoundingClientRect();
    return new Map(
      [...grid.querySelectorAll('[data-block-id]')]
        .filter((el) => el !== except)
        .map((el) => {
          const r = el.getBoundingClientRect();
          el.getAnimations().forEach((a) => a.cancel());
          return [el.dataset.blockId, { left: r.left - box.left + grid.scrollLeft, top: r.top - box.top + grid.scrollTop }];
        }),
    );
  };
  useLayoutEffect(() => {
    latest.current = { rects, onMove, onSwap, onResize };
    const grid = gridRef.current;
    if (grid && before.current) {
      const moving = !reduced();
      for (const el of grid.querySelectorAll('[data-block-id]')) {
        const was = before.current.get(el.dataset.blockId);
        if (!was) continue;
        const dx = was.left - el.offsetLeft;
        const dy = was.top - el.offsetTop;
        if (moving && (dx || dy)) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 220, easing: EASE_OUT });
      }
      before.current = null;
    }
  });

  const listen = (pointer, move, end) => {
    const onMoveEvent = (ev) => ev.pointerId === pointer && move(ev);
    const onEnd = (ev) => {
      if (ev.pointerId !== pointer) return;
      window.removeEventListener('pointermove', onMoveEvent);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      end(ev);
    };
    window.addEventListener('pointermove', onMoveEvent);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
  };

  /** A header pressed: the block's picked up once the pointer's moved a little. */
  const startMove = (id, e) => {
    if (e.button !== 0 || drag.current || e.target.closest(PRESSABLE)) return;
    const el = gridRef.current?.querySelector(`[data-block-id="${id}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    drag.current = {
      kind: 'move',
      id,
      el,
      sx: e.clientX,
      sy: e.clientY,
      x: e.clientX,
      y: e.clientY,
      grabX: e.clientX - r.left,
      grabY: e.clientY - r.top,
      live: false,
      place: null,
    };
    listen(
      e.pointerId,
      (ev) => {
        const d = drag.current;
        d.x = ev.clientX;
        d.y = ev.clientY;
        if (!d.live) {
          if (Math.hypot(d.x - d.sx, d.y - d.sy) < PICK_UP) return;
          d.live = true;
          // No text selected along the way.
          document.getSelection()?.removeAllRanges();
          document.documentElement.dataset.gridDrag = 'move';
          el.getAnimations().forEach((a) => a.cancel());
          setMoving({ id, place: null });
        }
        // Where it'd go: the place of the block under the pointer, to swap with; else the place it snaps to,
        // marked blocked where it would overlap another (nothing happens if it's let go there).
        const { rects: now } = latest.current;
        const me = now.get(id);
        const m = metrics();
        const col = (d.x - m.left) / m.step;
        const row = (d.y - m.top) / m.row;
        const over = [...now.values()].find((r) => r.id !== id && col >= r.x && col < r.x + r.w && row >= r.y && row < r.y + r.h);
        let place = null;
        if (over) place = { ...over, swap: over.id };
        else {
          // Where its top-left would be, in cells (fractional); the nearest whole place there, or, if that's
          // taken, the nearest free one a cell either way of it.
          const fx = clamp((d.x - d.grabX - m.left) / m.step, 0, COLUMNS - me.w);
          const fy = clamp((d.y - d.grabY - m.top) / m.row, 0, ROWS - me.h);
          const near = { id, w: me.w, h: me.h, x: Math.round(fx), y: Math.round(fy) };
          const free = (at) => ![...now.values()].some((r) => overlaps(at, r));
          const around = [-1, 0, 1]
            .flatMap((dx) => [-1, 0, 1].map((dy) => ({ ...near, x: near.x + dx, y: near.y + dy })))
            .filter((at) => at.x >= 0 && at.y >= 0 && at.x + at.w <= COLUMNS && at.y + at.h <= ROWS && free(at))
            .sort((a, b) => Math.hypot(a.x - fx, a.y - fy) - Math.hypot(b.x - fx, b.y - fy));
          const at = free(near) ? near : (around[0] ?? { ...near, blocked: true });
          if (at.x !== me.x || at.y !== me.y) place = at;
        }
        if (JSON.stringify(place) !== JSON.stringify(d.place)) {
          d.place = place;
          setMoving({ id, place });
        }
      },
      () => {
        const d = drag.current;
        drag.current = null;
        if (!d.live) return;
        delete document.documentElement.dataset.gridDrag;
        dragged.current = true;
        setTimeout(() => (dragged.current = false));
        // From where they are, to their new places.
        before.current = snapshot();
        const { rects: now, onMove: move, onSwap: swap } = latest.current;
        if (d.place?.swap) swap(now.get(id), now.get(d.place.swap));
        else if (d.place && !d.place.blocked) move(id, d.place.x, d.place.y);
        setMoving(null);
      },
    );
  };

  /** A corner pressed: the block's resized from it. @param {'nw' | 'ne' | 'sw' | 'se'} corner */
  const startResize = (id, corner, e) => {
    if (e.button !== 0 || drag.current) return;
    e.preventDefault();
    e.stopPropagation();
    const start = latest.current.rects.get(id);
    const el = gridRef.current?.querySelector(`[data-block-id="${id}"]`);
    if (!start || !el) return;
    const { step, row } = metrics();
    drag.current = { kind: 'resize', id };
    document.documentElement.dataset.gridDrag = 'resize';
    setResizingId(id);
    let last = JSON.stringify(start);
    listen(
      e.pointerId,
      (ev) => {
        const dx = Math.round((ev.clientX - e.clientX) / step);
        const dy = Math.round((ev.clientY - e.clientY) / row);
        let { x, y, w, h } = start;
        if (corner.includes('e')) w = clamp(start.w + dx, MIN_W, COLUMNS - start.x);
        else {
          x = clamp(start.x + dx, 0, start.x + start.w - MIN_W);
          w = start.x + start.w - x;
        }
        if (corner.includes('s')) h = clamp(start.h + dy, MIN_H, ROWS - start.y);
        else {
          y = clamp(start.y + dy, 0, start.y + start.h - MIN_H);
          h = start.y + start.h - y;
        }
        const next = { x, y, w, h };
        if (JSON.stringify(next) === last) return;
        // It stops at its neighbours rather than run into them.
        const others = [...latest.current.rects.values()];
        if (others.some((r) => overlaps({ id, x, y, w, h }, r))) return;
        last = JSON.stringify(next);
        before.current = snapshot(el);
        latest.current.onResize(id, next);
      },
      () => {
        drag.current = null;
        delete document.documentElement.dataset.gridDrag;
        setResizingId(null);
      },
    );
  };

  /** For a header's click capture: the click a drag ends with does nothing. */
  const swallowClick = (e) => {
    if (!dragged.current) return;
    e.stopPropagation();
    e.preventDefault();
  };

  return { moving, resizingId, startMove, startResize, swallowClick };
}
