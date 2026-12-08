'use client';

import { useLayoutEffect, useRef, useState } from 'react';

// Reordering a list by its grips: drag a grip (a line shows where it'll land, before or after the row
// under the pointer), or focus it and press the up or down arrow. Only the grip starts a drag, so the
// row's fields can still be clicked into and their text selected. When the order changes, the rows that
// moved glide from where they were to where they are (an on-screen move, so ease-in-out), unless the
// reader asked for less motion.

const glide = { duration: 220, easing: 'cubic-bezier(0.77, 0, 0.175, 1)' };

/** The list with the item `id` taken out and put back at `to` (an index in the list without it). */
export function moveItem(list, id, to) {
  const item = list.find((x) => x.id === id);
  const rest = list.filter((x) => x.id !== id);
  return [...rest.slice(0, to), item, ...rest.slice(to)];
}

/**
 * @param {string[]} ids The rows' ids, in order.
 * @param {(id: string, to: number) => void} onMove Move `id` to `to`, an index in the list without it.
 * @returns {(id: string, label: string) => { row: object, grip: object }} Props for a row and its grip.
 */
export function useSortable(ids, onMove) {
  // The row whose grip is held: made draggable there and then, in the pointer-down itself, as the browser
  // decides whether a drag can start before React would re-render.
  const armed = useRef(null);
  const armedRow = useRef(null);
  const disarm = () => {
    if (armedRow.current) armedRow.current.draggable = false;
    armed.current = null;
    armedRow.current = null;
  };
  const [drag, setDrag] = useState(null);
  const rows = useRef(new Map());
  const before = useRef(null);
  const order = ids.join('\u0000');

  // The glide: each row from where it was before the move to where it is now.
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const [id, el] of rows.current) {
      const top = was.get(id);
      if (top == null || !el) continue;
      const dy = top - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], glide);
    }
  }, [order]);

  const move = (id, to) => {
    const from = ids.indexOf(id);
    if (from === -1 || to === from || to < 0 || to > ids.length - 1) return;
    before.current = new Map([...rows.current].map(([key, el]) => [key, el?.getBoundingClientRect().top]));
    onMove(id, to);
  };

  return (id, label) => {
    const index = ids.indexOf(id);
    const side = drag?.overId === id ? drag.side : undefined;
    // No line where dropping wouldn't move it: on itself, or on the near side of a neighbour.
    const neighbour = side === 'before' ? ids[index - 1] : ids[index + 1];
    const showLine = side && drag.id !== id && neighbour !== drag.id;
    return {
      row: {
        ref: (el) => (el ? rows.current.set(id, el) : rows.current.delete(id)),
        'data-sort-row': '',
        // A drag is on in this list (rows that skip re-rendering need to know, to take the drop).
        'data-sorting': drag ? true : undefined,
        'data-dragging': drag?.id === id || undefined,
        'data-drop': showLine ? side : undefined,
        onDragStart: (e) => {
          if (armed.current !== id) return;
          e.stopPropagation();
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', label);
          setDrag({ id });
        },
        onDragOver: (e) => {
          if (!drag) return;
          e.preventDefault();
          e.stopPropagation();
          const r = e.currentTarget.getBoundingClientRect();
          const nextSide = e.clientY < r.top + r.height / 2 ? 'before' : 'after';
          if (drag.overId !== id || drag.side !== nextSide) setDrag({ ...drag, overId: id, side: nextSide });
        },
        onDrop: (e) => {
          if (!drag) return;
          e.preventDefault();
          e.stopPropagation();
          if (drag.overId && drag.side) {
            const from = ids.indexOf(drag.id);
            let to = ids.indexOf(drag.overId) + (drag.side === 'after' ? 1 : 0);
            if (from < to) to -= 1;
            move(drag.id, to);
          }
          setDrag(null);
          disarm();
        },
        onDragEnd: () => {
          setDrag(null);
          disarm();
        },
      },
      grip: {
        // A span, not a button: browsers won't start a drag from inside a button.
        role: 'button',
        tabIndex: 0,
        'aria-label': `Move ${label}`,
        'aria-description': 'Drag, or use the up and down arrow keys',
        onPointerDown: (e) => {
          disarm();
          armed.current = id;
          // Its own row, found from the grip (the nearest: a detail's grip finds the detail, not its card).
          const el = e.currentTarget.closest('[data-sort-row]');
          armedRow.current = el;
          if (el) el.draggable = true;
        },
        onPointerUp: () => !drag && disarm(),
        onKeyDown: (e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            move(id, index - 1);
          }
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            move(id, index + 1);
          }
        },
      },
    };
  };
}
