'use client';

import { useEffect, useRef } from 'react';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

// The field's zoom: from the whole field to a quarter of it across; the buttons step through these.
export const FIELD_ZOOMS = [1, 1.5, 2, 3, 4];
export const FIELD_FIT = { z: 1, x: 0, y: 0 };

/** A view of the field: `z` its zoom, `x` and `y` its top left corner, as fractions of the field. Kept on the field. */
export function fieldView(z, x, y) {
  const zoom = clamp(z, 1, FIELD_ZOOMS.at(-1));
  return { z: zoom, x: clamp(x, 0, 1 - 1 / zoom), y: clamp(y, 0, 1 - 1 / zoom) };
}

/** Zoomed to `z`, the point at `at` (a fraction of the view across and down) staying where it is. */
export function zoomAt(view, z, at = { x: 0.5, y: 0.5 }) {
  const next = clamp(z, 1, FIELD_ZOOMS.at(-1));
  const px = view.x + at.x / view.z;
  const py = view.y + at.y / view.z;
  return fieldView(next, px - at.x / next, py - at.y / next);
}

/**
 * The dataset's field, seen from above, to scale, to tap where an event happened; the spot goes on the event picked, and
 * shows here. For an event that goes somewhere: where it started (a ring), then where it ended (a dot), a
 * line between them, dashed while the end is a guess. A drag gives both at once.
 *
 * Zoomed, it shows part of the field (`view`): its lines stay 1px and its spots their size, drawn for the part
 * shown rather than scaled. Two fingers pinch and move it; so do a trackpad's pinch and scroll, Ctrl-scroll with a
 * mouse, and a drag with the middle button.
 */
export function Field({ field, view, onView, location, to, guessed, live, label, onPick }) {
  const area = useRef(null);
  const start = useRef(null);
  const pointers = useRef(new Map());
  const pinch = useRef(null);
  // Where a pointer is, as a fraction of the view, and as a point on the whole field.
  const inView = (e) => {
    const r = area.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const onField = (e) => {
    const p = inView(e);
    const v = view;
    return { x: clamp(v.x + p.x / v.z, 0, 1), y: clamp(v.y + p.y / v.z, 0, 1) };
  };
  // A move in pixels, as a move of the view. Each change builds on the last, however many come in a frame.
  const pan = (dx, dy) => {
    const r = area.current.getBoundingClientRect();
    onView((v) => fieldView(v.z, v.x - dx / r.width / v.z, v.y - dy / r.height / v.z));
  };

  // The wheel: a pinch (Ctrl on), zoom; a scroll, move round a zoomed field. Unzoomed, a scroll is the page's.
  useEffect(() => {
    const el = area.current?.parentElement;
    if (!el) return;
    const wheel = (e) => {
      // A trackpad's pinch comes in small steps; a mouse wheel's notch is capped at half again (or a third less).
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const at = inView(e);
        onView((v) => zoomAt(v, v.z * Math.exp(-clamp(e.deltaY, -40, 40) * 0.01), at));
      } else if (view.z > 1.001) {
        e.preventDefault();
        pan(-e.deltaX, -e.deltaY);
      }
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  const toView = (p) => ({ x: (p.x - view.x) * view.z * 100, y: (p.y - view.y) * view.z * 100 });
  const from = location && toView(location);
  const end = to && toView(to);
  return (
    <button
      type="button"
      className="coding-field-pitch"
      data-live={live || undefined}
      data-zoomed={view.z > 1.001 || undefined}
      style={{ '--coding-field-ratio': field.width / field.height }}
      aria-label={label}
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button === 1 && view.z > 1.001) {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          pinch.current = { pan: { x: e.clientX, y: e.clientY } };
          return;
        }
        if (e.button !== 0) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.current.size === 2) {
          // A second finger: a pinch, not a tap; the first finger's tap is off.
          start.current = null;
          const [a, b] = [...pointers.current.values()];
          pinch.current = { gap: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
          return;
        }
        start.current = { x: e.clientX, y: e.clientY, point: onField(e) };
      }}
      onPointerMove={(e) => {
        const p = pinch.current;
        if (!p) return;
        if (p.pan) {
          pan(e.clientX - p.pan.x, e.clientY - p.pan.y);
          p.pan = { x: e.clientX, y: e.clientY };
          return;
        }
        if (!pointers.current.has(e.pointerId)) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [a, b] = [...pointers.current.values()];
        const gap = Math.hypot(a.x - b.x, a.y - b.y);
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const r = area.current.getBoundingClientRect();
        onView((v) => {
          const zoomed = zoomAt(v, (v.z * gap) / p.gap, { x: (mid.x - r.left) / r.width, y: (mid.y - r.top) / r.height });
          return fieldView(zoomed.z, zoomed.x - (mid.x - p.mid.x) / r.width / zoomed.z, zoomed.y - (mid.y - p.mid.y) / r.height / zoomed.z);
        });
        pinch.current = { gap, mid };
      }}
      onPointerUp={(e) => {
        pointers.current.delete(e.pointerId);
        if (pinch.current) {
          // The pinch ends when the last finger lifts; until then the other finger only waits.
          if (pinch.current.pan || pointers.current.size === 0) pinch.current = null;
          return;
        }
        const down = start.current;
        start.current = null;
        if (!down) return;
        const dragged = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
        onPick(dragged ? { from: down.point, to: onField(e) } : { from: down.point });
      }}
      onPointerCancel={(e) => {
        pointers.current.delete(e.pointerId);
        start.current = null;
        if (pointers.current.size === 0) pinch.current = null;
      }}
    >
      <span ref={area} className="coding-field-area">
        <svg
          className="coding-field-lines"
          viewBox={`${view.x * field.width} ${view.y * field.height} ${field.width / view.z} ${field.height / view.z}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <rect x={0} y={0} width={field.width} height={field.height} />
          {field.draw()}
        </svg>
        {from && end && (
          <svg className="coding-path" viewBox="0 0 100 100" preserveAspectRatio="none" data-guessed={guessed || undefined} aria-hidden>
            <line x1={from.x} y1={from.y} x2={end.x} y2={end.y} />
          </svg>
        )}
        {from && <span className="coding-spot" data-from={end ? true : undefined} style={{ left: `${from.x}%`, top: `${from.y}%` }} />}
        {end && <span className="coding-spot" data-guessed={guessed || undefined} style={{ left: `${end.x}%`, top: `${end.y}%` }} />}
      </span>
    </button>
  );
}
