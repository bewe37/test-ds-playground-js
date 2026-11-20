'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { theme as antdTheme } from 'antd';

// Drawings on the paused frame: pen, arrow, line, ellipse, rectangle and text, in one of the draw
// colours and one of three sizes. Shapes live in the video's own space, 1000 units tall and as wide
// as its aspect ratio makes it, so a drawing lands on the same spot of the frame at any player size,
// letterboxed or not.

export const VIEW_HEIGHT = 1000;
// A shape's size: its stroke and, for text, its type, in those units (5 is 4px on an 800px-tall video).
export const SHAPE_SIZES = {
  s: { label: 'Small', stroke: 3, text: 26 },
  m: { label: 'Medium', stroke: 5, text: 36 },
  l: { label: 'Large', stroke: 9, text: 54 },
};
const sizeOf = (shape) => SHAPE_SIZES[shape.size] ?? SHAPE_SIZES.m;
// Smaller than this (a tap, a twitch), a shape isn't kept.
const MIN_SIZE = 6;
// How wide along a shape it can be taken hold of: about 14px on an 800px-tall video.
const HIT = 18;
// The selection's handles, and the room its box leaves around the shape, in screen px.
const HANDLE = 9;
const HANDLE_HIT = 20;
const BOX_GAP = 6;
const HALO = 'rgb(255 255 255 / 45%)';

/**
 * @typedef {[number, number]} Point
 * @typedef {object} AnnotationShape
 * @property {string} id
 * @property {'pen' | 'arrow' | 'line' | 'ellipse' | 'rect' | 'text'} tool
 * @property {string} color
 * @property {'s' | 'm' | 'l'} [size] Medium by default.
 * @property {Point[]} [points] Pen.
 * @property {Point} [from] The others: where the drag started…
 * @property {Point} [to] …and ended. Text sits at `from`.
 * @property {string} [text]
 */

const viewWidth = (aspect) => Math.round(VIEW_HEIGHT * aspect);

// A smooth line through the pen's points: each one a control point, the curve passing their midpoints.
function penPath(points) {
  if (points.length < 3) return `M${points.map((p) => p.join(' ')).join(' L')}`;
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const last = points.at(-1);
  return `${d} L${last[0]} ${last[1]}`;
}

// The arrowhead grows with the stroke, so a thick arrow doesn't end in a stub.
function arrowHead([x1, y1], [x2, y2], stroke) {
  const head = 14 + stroke * 2.4;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const wing = (side) => [x2 - head * Math.cos(angle + side * 0.5), y2 - head * Math.sin(angle + side * 0.5)];
  const [a, b] = [wing(1), wing(-1)];
  return `M${a[0]} ${a[1]} L${x2} ${y2} L${b[0]} ${b[1]}`;
}

// How a shape is drawn: as itself; as a halo under it (hovered, so you see what you'd take hold of);
// or as its hit area, an invisible wide stroke along it to take hold of.
const looks = {
  shape: (shape, stroke) => ({ stroke: shape.color, strokeWidth: stroke }),
  halo: (shape, stroke) => ({ stroke: HALO, strokeWidth: stroke + 8 }),
  hit: (shape, stroke) => ({ stroke: 'transparent', strokeWidth: Math.max(HIT, stroke + 10), pointerEvents: 'stroke' }),
};

/** @param {{ shape: AnnotationShape, look?: 'shape' | 'halo' | 'hit' }} props */
export function Shape({ shape, look = 'shape' }) {
  const { stroke: width, text: fontSize } = sizeOf(shape);
  const stroke = { ...looks[look](shape, width), fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  const { from, to } = shape;
  switch (shape.tool) {
    case 'pen':
      return <path d={penPath(shape.points)} {...stroke} />;
    case 'line':
      return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} {...stroke} />;
    case 'arrow':
      return (
        <g {...stroke}>
          <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
          <path d={arrowHead(from, to, width)} />
        </g>
      );
    case 'ellipse':
      return (
        <ellipse cx={(from[0] + to[0]) / 2} cy={(from[1] + to[1]) / 2} rx={Math.abs(to[0] - from[0]) / 2} ry={Math.abs(to[1] - from[1]) / 2} {...stroke} />
      );
    case 'rect':
      return (
        <rect
          x={Math.min(from[0], to[0])}
          y={Math.min(from[1], to[1])}
          width={Math.abs(to[0] - from[0])}
          height={Math.abs(to[1] - from[1])}
          rx={4}
          {...stroke}
        />
      );
    case 'text':
      // From its top-left corner, as typed; a dark edge keeps it readable on grass and on shirts. Its
      // halo is a light edge; its hit area, the text itself.
      return (
        <text
          x={from[0]}
          y={from[1]}
          dominantBaseline="hanging"
          fontSize={fontSize}
          fontWeight={600}
          className={look === 'shape' ? 'player-annotation-text' : undefined}
          data-shape={look === 'shape' ? shape.id : undefined}
          {...(look === 'shape' && { fill: shape.color })}
          {...(look === 'halo' && { fill: 'none', stroke: HALO, strokeWidth: 10, strokeLinejoin: 'round' })}
          {...(look === 'hit' && { fill: 'transparent', stroke: 'transparent', strokeWidth: 12, pointerEvents: 'all' })}
        >
          {shape.text}
        </text>
      );
    default:
      return null;
  }
}

/**
 * The frame the shapes sit in: the video's picture, wherever object-fit: contain puts it in the
 * stage (the element the video fills, positioned). Absolute, over it.
 * @param {{ aspect: number, children: import('react').ReactNode, className?: string, style?: import('react').CSSProperties }} props
 */
export function AnnotationFrame({ aspect, children, className, style }) {
  // It's put over the video, outside the themed UI, so its text takes the theme's font itself.
  const { token } = antdTheme.useToken();
  return (
    <div className={['player-annotation-stage', className].filter(Boolean).join(' ')} style={{ '--aspect': aspect, fontFamily: token.fontFamily, ...style }}>
      <div className="player-annotation-frame">{children}</div>
    </div>
  );
}

/**
 * A posted drawing, over the video while its frame is on screen. With `onOpen`, it's yours to change:
 * hovering a shape lights it, and clicking it opens the drawing with that shape selected.
 * @param {{ shapes: AnnotationShape[], aspect?: number, onOpen?: (shapeId: string) => void }} props
 */
export function AnnotationView({ shapes, aspect = 16 / 9, onOpen }) {
  return (
    <AnnotationFrame aspect={aspect} className="player-annotation-view">
      <svg className="player-annotation-svg" viewBox={`0 0 ${viewWidth(aspect)} ${VIEW_HEIGHT}`} aria-hidden>
        {shapes.map((shape) =>
          onOpen ? (
            // Its halo, itself, then its hit area on top: hovering the hit area lights this one alone.
            <g key={shape.id} className="player-annotation-view-shape" data-shape-id={shape.id} onClick={() => onOpen(shape.id)}>
              <g className="player-annotation-view-halo">
                <Shape shape={shape} look="halo" />
              </g>
              <Shape shape={shape} />
              <Shape shape={shape} look="hit" />
            </g>
          ) : (
            <Shape key={shape.id} shape={shape} />
          ),
        )}
      </svg>
    </AnnotationFrame>
  );
}

// Shift keeps a line or arrow to 45° steps, and an ellipse or rectangle round or square.
function constrain(tool, from, to) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  if (tool === 'line' || tool === 'arrow') {
    const step = Math.PI / 4;
    const angle = Math.round(Math.atan2(dy, dx) / step) * step;
    const length = Math.hypot(dx, dy);
    return [from[0] + length * Math.cos(angle), from[1] + length * Math.sin(angle)];
  }
  const size = Math.max(Math.abs(dx), Math.abs(dy));
  return [from[0] + Math.sign(dx || 1) * size, from[1] + Math.sign(dy || 1) * size];
}

let nextId = 0;
const newId = () => `shape-${Date.now().toString(36)}-${(nextId += 1)}`;

// A shape's points: the pen's, or where its drag started and ended.
const pointsOf = (shape) => shape.points ?? [shape.from, shape.to].filter(Boolean);
function boxOf(shape) {
  const xs = pointsOf(shape).map((p) => p[0]);
  const ys = pointsOf(shape).map((p) => p[1]);
  return { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
}

// A text's box, as it's drawn (600, from its top-left, at its size), measured with canvas text metrics.
let measurer = null;
function textBoxOf(shape, fontFamily) {
  measurer ??= document.createElement('canvas').getContext('2d');
  const size = sizeOf(shape).text;
  measurer.font = `600 ${size}px ${fontFamily}`;
  measurer.textBaseline = 'hanging';
  const m = measurer.measureText(shape.text);
  const [x, y] = shape.from;
  return { x1: x - m.actualBoundingBoxLeft, y1: y - m.actualBoundingBoxAscent, x2: x + m.actualBoundingBoxRight, y2: y + m.actualBoundingBoxDescent };
}

/** A shape moved by dx, dy (in the video's units). */
export function moveShape(shape, dx, dy) {
  const by = ([x, y]) => [x + dx, y + dy];
  return shape.points ? { ...shape, points: shape.points.map(by) } : { ...shape, from: by(shape.from), ...(shape.to && { to: by(shape.to) }) };
}

// The handles a selected shape has: a line or arrow, its two ends; a rectangle, ellipse or pen
// drawing, the corners of its box. Text has none: its size is picked in the card.
const corners = [
  { key: 'nw', x: 'x1', y: 'y1', opposite: 'se', cursor: 'nwse-resize' },
  { key: 'ne', x: 'x2', y: 'y1', opposite: 'sw', cursor: 'nesw-resize' },
  { key: 'sw', x: 'x1', y: 'y2', opposite: 'ne', cursor: 'nesw-resize' },
  { key: 'se', x: 'x2', y: 'y2', opposite: 'nw', cursor: 'nwse-resize' },
];
function handlesOf(shape) {
  if (shape.tool === 'text') return [];
  if (shape.tool === 'line' || shape.tool === 'arrow') {
    return [
      { key: 'from', at: shape.from, cursor: 'move' },
      { key: 'to', at: shape.to, cursor: 'move' },
    ];
  }
  const box = boxOf(shape);
  return corners.map((c) => ({ key: c.key, at: [box[c.x], box[c.y]], cursor: c.cursor }));
}

// A shape with one of its handles dragged to `at`: a line's end goes there; a box's corner does, its
// opposite corner staying put (Shift: square). A pen drawing scales from that corner, keeping its
// proportions, as freehand distorts badly otherwise.
function resizeShape(shape, handle, at, shift) {
  if (handle === 'from' || handle === 'to') {
    const other = handle === 'from' ? shape.to : shape.from;
    return { ...shape, [handle]: shift ? constrain(shape.tool, other, at) : at };
  }
  const box = boxOf(shape);
  const corner = corners.find((c) => c.key === handle);
  const opposite = corners.find((c) => c.key === corner.opposite);
  const anchor = [box[opposite.x], box[opposite.y]];
  if (shape.tool !== 'pen') return { ...shape, from: anchor, to: shift ? constrain('rect', anchor, at) : at };
  const was = [box[corner.x], box[corner.y]];
  const scale = (axis) => (Math.abs(was[axis] - anchor[axis]) < 1 ? 1 : (at[axis] - anchor[axis]) / (was[axis] - anchor[axis]));
  const s = Math.max(0.1, Math.max(scale(0), scale(1)));
  return { ...shape, points: shape.points.map(([x, y]) => [anchor[0] + (x - anchor[0]) * s, anchor[1] + (y - anchor[1]) * s]) };
}

/**
 * Where the drawing happens: drag to draw with the tool; with Text, click where it goes and type
 * (Enter or clicking away keeps it, Esc drops it). A shape already there can be selected: hovered,
 * it's lit (along its line, or the text itself); pressed, it's selected (a box, with handles to
 * resize it) and dragging carries it (Shift: straight across or down). Pressing an empty part of the
 * frame lets go of it.
 * @param {object} props
 * @param {number} props.aspect
 * @param {AnnotationShape['tool']} props.tool
 * @param {string} props.color
 * @param {'s' | 'm' | 'l'} [props.size] For new shapes.
 * @param {AnnotationShape[]} props.shapes
 * @param {(shape: AnnotationShape) => void} props.onAdd
 * @param {(shape: AnnotationShape) => void} [props.onChange] A shape moved or resized: it, as it is now. Makes shapes selectable.
 * @param {string | null} [props.selectedId]
 * @param {(id: string | null) => void} [props.onSelect]
 */
export function DrawingSurface({ aspect, tool, color, size = 'm', shapes, onAdd, onChange, selectedId = null, onSelect }) {
  const width = viewWidth(aspect);
  const svgRef = useRef(null);
  const pointer = useRef(null);
  // The shape being drawn, also kept in a ref: pointerup can come before the last move renders.
  const [draft, setDraftState] = useState(null);
  const draftRef = useRef(null);
  const setDraft = (next) => {
    draftRef.current = next;
    setDraftState(next);
  };
  const [typing, setTyping] = useState(null);
  // A shape being moved or resized: what's being done to it, and how it looks so far (a ref too, for
  // pointerup). And the one under the pointer, lit.
  const edit = useRef(null);
  const [preview, setPreviewState] = useState(null);
  const previewRef = useRef(null);
  const setPreview = (next) => {
    previewRef.current = next;
    setPreviewState(next);
  };
  const [hovered, setHovered] = useState(null);
  const [editCursor, setEditCursor] = useState(null);

  // Video units to a screen px, for the selection's handles and gaps, which keep their size at any
  // player size. And a selected text's box, measured, as type has no points to go by.
  const [unit, setUnit] = useState(1);
  useLayoutEffect(() => {
    const svg = svgRef.current;
    const measure = () => setUnit(VIEW_HEIGHT / (svg.getBoundingClientRect().height || VIEW_HEIGHT));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);
  const selected = shapes.find((s) => s.id === selectedId) ?? null;
  const shown = (shape) => (preview?.id === shape.id ? preview : shape);
  const selectedShown = selected && shown(selected);
  const { token } = antdTheme.useToken();

  const toPoint = (e) => {
    const box = svgRef.current.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * width, ((e.clientY - box.top) / box.height) * VIEW_HEIGHT];
  };

  const commitText = () => {
    if (typing?.value.trim()) onAdd({ id: newId(), tool: 'text', color: typing.color, size: typing.size, from: typing.at, text: typing.value.trim() });
    setTyping(null);
  };

  const onPointerDown = (e) => {
    // One pointer draws at a time; a second finger, or another button, is ignored.
    if (e.button !== 0 || pointer.current !== null) return;
    // An empty part of the frame: lets go of the selected shape, and draws as usual.
    onSelect?.(null);
    const at = toPoint(e);
    if (tool === 'text') {
      // Not focus: the text field placed below takes it.
      e.preventDefault();
      commitText();
      setTyping({ at, value: '', color, size });
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    pointer.current = e.pointerId;
    setDraft(tool === 'pen' ? { tool, color, size, points: [at] } : { tool, color, size, from: at, to: at });
  };

  // Taking hold of a shape (to move it) or of one of its handles (to resize it): it's selected, and
  // keys go to it (Delete, Esc) rather than the note.
  const beginEdit = (e, shape, handle = null) => {
    if (!onChange || e.button !== 0 || pointer.current !== null) return;
    e.preventDefault();
    e.stopPropagation();
    commitText();
    if (document.activeElement instanceof HTMLElement && !document.activeElement.closest('.player-annotation-surface')) document.activeElement.blur();
    onSelect?.(shape.id);
    svgRef.current.setPointerCapture(e.pointerId);
    pointer.current = e.pointerId;
    // Moved, its middle keeps inside the frame, so it can't be lost off an edge.
    const box = boxOf(shape);
    edit.current = { shape, handle, from: toPoint(e), middle: [(box.x1 + box.x2) / 2, (box.y1 + box.y2) / 2] };
    setEditCursor(handle ? (handlesOf(shape).find((h) => h.key === handle)?.cursor ?? 'move') : 'move');
    setPreview(null);
  };

  const onPointerMove = (e) => {
    if (e.pointerId !== pointer.current) return;
    const at = toPoint(e);
    const current = edit.current;
    if (current) {
      if (current.handle) return setPreview(resizeShape(current.shape, current.handle, at, e.shiftKey));
      let dx = at[0] - current.from[0];
      let dy = at[1] - current.from[1];
      if (e.shiftKey) {
        if (Math.abs(dx) > Math.abs(dy)) dy = 0;
        else dx = 0;
      }
      dx = Math.min(width - current.middle[0], Math.max(-current.middle[0], dx));
      dy = Math.min(VIEW_HEIGHT - current.middle[1], Math.max(-current.middle[1], dy));
      return setPreview(moveShape(current.shape, dx, dy));
    }
    const d = draftRef.current;
    if (d.tool !== 'pen') return setDraft({ ...d, to: e.shiftKey ? constrain(d.tool, d.from, at) : at });
    const last = d.points.at(-1);
    if (Math.hypot(at[0] - last[0], at[1] - last[1]) >= 2) setDraft({ ...d, points: [...d.points, at] });
  };

  const onPointerUp = (e) => {
    if (e.pointerId !== pointer.current) return;
    pointer.current = null;
    if (edit.current) {
      const changed = previewRef.current;
      edit.current = null;
      setPreview(null);
      setEditCursor(null);
      if (changed && e.type !== 'pointercancel') onChange(changed);
      return;
    }
    const draft = draftRef.current;
    setDraft(null);
    if (!draft || e.type === 'pointercancel') return;
    const extent =
      draft.tool === 'pen'
        ? draft.points.reduce((most, p) => Math.max(most, Math.hypot(p[0] - draft.points[0][0], p[1] - draft.points[0][1])), 0)
        : Math.hypot(draft.to[0] - draft.from[0], draft.to[1] - draft.from[1]);
    if (extent >= MIN_SIZE) onAdd({ ...draft, id: newId() });
  };

  // The selection: a box around the shape (a line or arrow has none, its ends are its handles), and
  // its handles, white with a dark edge so they read on any footage. Kept the same size on screen.
  let selection = null;
  if (selectedShown) {
    const stroke = sizeOf(selectedShown).stroke;
    const lined = selectedShown.tool === 'line' || selectedShown.tool === 'arrow';
    const b = selectedShown.tool === 'text' ? textBoxOf(selectedShown, token.fontFamily) : boxOf(selectedShown);
    const gap = stroke / 2 + BOX_GAP * unit;
    const outline = { fill: 'none', vectorEffect: 'non-scaling-stroke', pointerEvents: 'none' };
    selection = (
      <g className="player-annotation-selection">
        {!lined && b && (
          <>
            <rect
              x={b.x1 - gap}
              y={b.y1 - gap}
              width={b.x2 - b.x1 + gap * 2}
              height={b.y2 - b.y1 + gap * 2}
              {...outline}
              stroke="rgb(0 0 0 / 45%)"
              strokeWidth={3}
            />
            <rect x={b.x1 - gap} y={b.y1 - gap} width={b.x2 - b.x1 + gap * 2} height={b.y2 - b.y1 + gap * 2} {...outline} stroke="#fff" strokeWidth={1} />
          </>
        )}
        {handlesOf(selectedShown).map((h) => {
          // A box's handles sit on its corners, out with its gap; a line's, on its ends.
          const at = lined ? h.at : [h.at[0] + (h.key.includes('w') ? -gap : gap), h.at[1] + (h.key.includes('n') ? -gap : gap)];
          return (
            <g key={h.key} style={{ cursor: h.cursor }} onPointerDown={(e) => beginEdit(e, selected, h.key)}>
              <rect
                x={at[0] - (HANDLE_HIT * unit) / 2}
                y={at[1] - (HANDLE_HIT * unit) / 2}
                width={HANDLE_HIT * unit}
                height={HANDLE_HIT * unit}
                fill="transparent"
              />
              <rect
                x={at[0] - (HANDLE * unit) / 2}
                y={at[1] - (HANDLE * unit) / 2}
                width={HANDLE * unit}
                height={HANDLE * unit}
                rx={2 * unit}
                fill="#fff"
                stroke="rgb(0 0 0 / 50%)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
      </g>
    );
  }

  return (
    <>
      <svg
        ref={svgRef}
        className="player-annotation-svg player-annotation-surface"
        data-tool={tool}
        data-editing={editCursor ? true : undefined}
        style={editCursor ? { cursor: editCursor } : undefined}
        // While drawing, shapes under the pointer aren't lit or taken hold of.
        data-drawing={draft ? true : undefined}
        viewBox={`0 0 ${width} ${VIEW_HEIGHT}`}
        role="img"
        aria-label={`Drawing on the frame, ${shapes.length} ${shapes.length === 1 ? 'shape' : 'shapes'}${selected ? ', one selected' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {shapes.map((shape) => {
          const now = shown(shape);
          const lit = shape.id !== selectedId && !preview && !draft && hovered === shape.id;
          return (
            <g key={shape.id}>
              {lit && <Shape shape={now} look="halo" />}
              <Shape shape={now} />
              {onChange && (
                <g
                  className="player-annotation-hit"
                  onPointerDown={(e) => beginEdit(e, shape)}
                  onPointerEnter={() => setHovered(shape.id)}
                  onPointerLeave={() => setHovered((h) => (h === shape.id ? null : h))}
                >
                  <Shape shape={now} look="hit" />
                </g>
              )}
            </g>
          );
        })}
        {draft && <Shape shape={{ ...draft, id: 'draft' }} />}
        {selection}
      </svg>
      {typing && (
        <input
          // Placed by the click that made it; it's what that click was for.
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          className="player-annotation-text-field"
          aria-label="Text on the frame"
          value={typing.value}
          size={Math.max(1, typing.value.length)}
          onChange={(e) => setTyping({ ...typing, value: e.target.value })}
          onBlur={commitText}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitText();
            } else if (e.key === 'Escape') {
              e.stopPropagation();
              setTyping(null);
            }
          }}
          style={{
            left: `${(typing.at[0] / width) * 100}%`,
            top: `${(typing.at[1] / VIEW_HEIGHT) * 100}%`,
            color: typing.color,
            // The size it'll be: its share of the frame's height, as the drawing's text is.
            fontSize: `calc(var(--frame-h) * ${SHAPE_SIZES[typing.size].text / VIEW_HEIGHT})`,
          }}
        />
      )}
    </>
  );
}
