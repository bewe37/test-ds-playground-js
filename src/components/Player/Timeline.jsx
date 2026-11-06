'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EditFilled } from '@ant-design/icons';
import { Tooltip } from 'antd';
import { formatTime } from '../PlaylistPanel/labels';

// Prism "Player / Controls", its zoomed timeline (68px): the ruler (20px: ticks every 10 seconds,
// annotation markers on its bottom edge), the clip track under it (44px), and the playhead through
// both. It shows a window of the match around the playhead (PlayerControls moves it on).

/**
 * @typedef {object} PlayerClip
 * @property {string} id
 * @property {number} start In seconds.
 * @property {number} end
 * @property {string} label e.g. "3 · Kolisi carry".
 */

/**
 * @typedef {object} PlayerAnnotation
 * @property {string} id
 * @property {number} time In seconds.
 * @property {string} initials Of its author.
 * @property {string} [color] The author's fill; the marker blue otherwise.
 * @property {boolean} [drawing] It has a drawing as well as the comment.
 * @property {string} [text] The comment, shown on hover.
 */

const TICK = 10;

// A tick's time fades out under the playhead's time (or a new clip's): that close to it, in px (half
// a label and half the playhead's, and a little room).
const COVER = 44;

// Dragging into the last EDGE px at either end (or past it) scrolls the timeline that way, faster the
// further out, up to MAX_PAN px a frame.
const EDGE = 24;
const MAX_PAN = 12;

// Tick steps, in seconds: the finest one at least minTick that leaves TICK_GAP px between labels.
// Below a second they're whole frames (1, 2, 5 and 10 of them), as in an editor's timeline.
const SECOND_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
const FRAME_STEPS = [1, 2, 5, 10];
const TICK_GAP = 80;
// Frames get a tick of their own once they're this far apart, and times then show the frame.
const FRAME_TICK_GAP = 6;

// A time over the timeline, centred on its point but kept inside the timeline at either end.
function TimeLabel({ at, width, className, children, onPointerDown }) {
  const ref = useRef(null);
  const [half, setHalf] = useState(0);
  // Measured again whenever its size changes: its time, or the font arriving.
  useLayoutEffect(() => {
    const el = ref.current;
    const measure = () => setHalf(el.getBoundingClientRect().width / 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const nudge = Math.max(0, half - at) - Math.max(0, at + half - width);
  return (
    <span ref={ref} className={className} style={{ '--nudge': `${nudge}px` }} onPointerDown={onPointerDown}>
      {children}
    </span>
  );
}

/**
 * @param {object} props
 * @param {number} props.currentTime
 * @param {number} props.duration
 * @param {number} props.start Where the window starts, in seconds.
 * @param {number} props.span Seconds across the timeline.
 * @param {number} [props.origin] The time shown as 0:00 (a clip's start, in clip mode).
 * @param {number} [props.minTick] The finest labelled tick step, in seconds (a frame's length allows frames).
 * @param {[number, number]} [props.startRange] Where the window can start, first and last: an edge-scroll stops there.
 * @param {PlayerClip[]} props.clips
 * @param {PlayerAnnotation[]} props.annotations
 * @param {{ start: number, end: number, edge: 'start' | 'end' | 'move' | null, label: string }} [props.draft] The clip being made: its In and Out, and what's being adjusted (an end, the whole clip, or nothing yet).
 * @param {(edge: 'start' | 'end', time: number) => void} [props.onDraftEdge] Moves an end of the new clip: its handles drag, and arrow a frame at a time.
 * @param {(start: number) => void} [props.onDraftMove] Moves the whole new clip, keeping its length: it drags by its body, and arrows a frame at a time.
 * @param {number} [props.frame] A frame's length, in seconds.
 * @param {(direction: 1 | -1) => void} [props.onZoom] Ctrl/⌘ + wheel over the timeline: 1 zooms in.
 * @param {string} [props.selectedClipId]
 * @param {(time: number) => void} props.onSeek
 * @param {(clip: PlayerClip) => void} [props.onClipSelect] Makes clips pressable; without it they're just shown, and scrubbing goes on over them.
 * @param {(clip: PlayerClip) => void} [props.onClipOpen] On double-click.
 * @param {(annotation: PlayerAnnotation) => void} [props.onAnnotationClick]
 * @param {(dragging: boolean) => void} [props.onDragChange] A drag on the timeline started or ended (scrubbing, or a new clip's end
 *   or body): the window only moves by `onPan` meanwhile.
 * @param {(seconds: number) => void} [props.onPan] Scroll the window by this much: dragging at either end, or a sideways
 *   wheel or trackpad swipe. Without it (clip mode), the window holds still.
 * @param {object} props.tokens The Player tokens.
 */
export function Timeline({ currentTime, duration, start, span, origin = 0, minTick = TICK, clips, annotations, draft, onDraftEdge, onDraftMove, frame = 1 / 25, startRange = [0, Infinity], onZoom, selectedClipId, onSeek, onClipSelect, onClipOpen, onAnnotationClick, onDragChange, onPan, tokens }) {
  const ref = useRef(null);
  const end = start + span;
  // Its width, to keep tick labels clear of the ends and the playhead's time.
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    const observer = new ResizeObserver(() => setWidth(el.clientWidth));
    observer.observe(el);
    setWidth(el.clientWidth);
    return () => observer.disconnect();
  }, []);
  const px = (time) => ((time - start) / span) * width;
  const x = (time) => `${((time - start) / span) * 100}%`;
  const inView = (time) => time >= start && time <= end;

  // The latest window and handlers, for the wheel listener and the edge-scroll loop.
  const latest = useRef(null);
  useLayoutEffect(() => {
    latest.current = { start, span, onZoom, onPan };
  });
  // Ctrl/⌘ + wheel zooms; a sideways wheel or trackpad swipe scrolls the timeline.
  useEffect(() => {
    const el = ref.current;
    const onWheel = (e) => {
      const { onZoom: zoom, onPan: pan, span: shown } = latest.current;
      if ((e.ctrlKey || e.metaKey) && zoom && e.deltaY) {
        e.preventDefault();
        zoom(e.deltaY < 0 ? 1 : -1);
      } else if (pan && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        pan((e.deltaX / el.clientWidth) * shown);
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  // The time under a point, by the window as it is now (it can move mid-drag), kept inside the window:
  // dragged past an end, a time waits at that end while the timeline scrolls on.
  const timeAt = (clientX) => {
    const box = ref.current.getBoundingClientRect();
    const { start: from, span: shown } = latest.current;
    const time = from + Math.min(1, Math.max(0, (clientX - box.left) / box.width)) * shown;
    return Math.min(duration || time, Math.max(0, time));
  };

  // Every drag on the timeline goes through here: scrubbing, a new clip's end, or the new clip
  // itself. It follows the pointer; held at either end (or past it), the timeline scrolls that way
  // and the drag goes along with it. It listens on the window, so it carries on (and ends) wherever
  // the pointer goes, even if what was taken hold of scrolls away.
  const drag = useRef(null);
  const [dragKind, setDragKind] = useState(null);
  const endDrag = () => {
    const current = drag.current;
    if (!current) return;
    current.stop();
    drag.current = null;
    setDragKind(null);
    onDragChange?.(false);
  };
  const beginDrag = (e, kind, apply) => {
    e.preventDefault();
    e.stopPropagation();
    const current = { apply, x: e.clientX, frame: 0 };
    const onMove = (event) => {
      current.x = event.clientX;
      current.apply(event.clientX);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    current.stop = () => {
      cancelAnimationFrame(current.frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
    const tick = () => {
      const box = ref.current.getBoundingClientRect();
      const over = current.x < box.left + EDGE ? current.x - (box.left + EDGE) : current.x > box.right - EDGE ? current.x - (box.right - EDGE) : 0;
      const { onPan: pan, start: from, span: shown } = latest.current;
      if (over && pan) {
        // Where the window goes (as PlayerControls keeps it, inside the match), so the dragged time is
        // worked out against it in this same frame. A frame apart, the playhead would blink out of view.
        const to = Math.max(startRange[0], Math.min(from + (Math.max(-MAX_PAN, Math.min(MAX_PAN, over / 8)) / box.width) * shown, startRange[1]));
        if (to !== from) {
          pan(to - from);
          latest.current = { ...latest.current, start: to };
          current.apply(current.x);
        }
      }
      current.frame = requestAnimationFrame(tick);
    };
    current.frame = requestAnimationFrame(tick);
    drag.current = current;
    setDragKind(kind);
    onDragChange?.(true);
  };
  useEffect(() => () => drag.current?.stop(), []);

  // The new clip's times shown over it: the end being adjusted, or both while it's moved. Not where
  // the playhead is: its time is already there.
  const shownEdges = (draft && onDraftEdge && draft.edge ? (draft.edge === 'move' ? ['start', 'end'] : [draft.edge]) : []).filter(
    (edge) => Math.abs(draft[edge] - currentTime) >= frame / 2,
  );

  const fps = Math.round(1 / frame);
  const framePx = (frame / span) * width;
  const showFrames = framePx >= FRAME_TICK_GAP;
  const steps = [...FRAME_STEPS.map((n) => n * frame).filter((s) => s < 1), ...SECOND_STEPS];
  const step = steps.find((s) => s >= minTick - 1e-9 && (s / span) * width >= TICK_GAP) ?? steps[steps.length - 1];
  const ticks = [];
  // One past each end too, so labels slide in and out of the faded ends as the timeline moves.
  // Counted, not added up, so sub-second steps don't drift off their frames.
  for (let n = Math.ceil((start - origin) / step) - 1; origin + n * step <= end + step; n += 1) if (n >= 0) ticks.push(origin + n * step);
  // A time as m:ss, or m:ss:ff (its frame) when frames are told apart: zoomed in, or on a frame tick.
  const label = (time, withFrame = showFrames || step < 1) => {
    const t = Math.max(0, time - origin);
    if (!withFrame) return formatTime(t);
    const frames = Math.round(t * fps);
    return `${formatTime(Math.floor(frames / fps))}:${String(frames % fps).padStart(2, '0')}`;
  };
  // Clear of the playhead's time, and of the time of a new clip's end being adjusted.
  const covered = [currentTime, ...shownEdges.map((edge) => draft[edge])].filter(inView);
  // Times with their frame are wider, so they clear more room.
  const cover = showFrames || step < 1 ? COVER + 14 : COVER;
  const isCovered = (t) => covered.some((c) => Math.abs(px(t) - px(c)) < cover);


  const ranges = [
    ...clips.map((clip) => ({
      key: clip.id,
      clip,
      left: clip.start,
      right: clip.end,
      // Shown only (a clip open on its own) it's the whole timeline, so it's always the one playing.
      state:
        clip.id === selectedClipId ? 'selected' : !onClipSelect || (currentTime >= clip.start && currentTime < clip.end) ? 'active' : 'default',
      label: clip.label,
      // While a new clip is being set, the others stay in sight for reference, but step back.
      dimmed: Boolean(draft),
    })),
    ...(draft ? [{ key: 'draft', left: draft.start, right: draft.end, state: 'draft-set', label: draft.label }] : []),
  ].filter((r) => r.right >= start && r.left <= end);
  const edges = draft && onDraftEdge ? ['start', 'end'].filter((edge) => inView(draft[edge])) : [];

  return (
    <div
      ref={ref}
      className="player-timeline"
      role="slider"
      tabIndex={0}
      aria-label="Timeline"
      aria-valuemin={0}
      aria-valuemax={Math.round(origin ? span : duration)}
      aria-valuenow={Math.round(currentTime - origin)}
      aria-valuetext={label(currentTime)}
      // Press anywhere on the ruler or the empty track and drag to scrub.
      onPointerDown={(e) => {
        if (e.button !== 0 || e.target.closest('button.player-clip, .player-clip-new, .player-marker, .player-trim')) return;
        onSeek(timeAt(e.clientX));
        beginDrag(e, 'scrub', (clientX) => onSeek(timeAt(clientX)));
      }}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!step) return;
        e.preventDefault();
        e.stopPropagation();
        onSeek(currentTime + step * (e.shiftKey ? 10 : 1));
      }}
    >
      {/* Zoomed in, a short tick at every frame along the ruler's foot. */}
      <div
        className="player-ruler"
        aria-hidden
        style={
          showFrames
            ? { backgroundSize: `${framePx}px 3px`, backgroundPositionX: `${px(Math.ceil(start / frame) * frame)}px` }
            : { backgroundImage: 'none' }
        }
      >
        {/* The ends fade (see the CSS), and a tick under the playhead's time fades out, as in Figma. */}
        {ticks.map((t) => (
          <span key={Math.round(t * fps)} className="player-tick" data-covered={isCovered(t) || undefined} style={{ left: x(t) }}>
            {label(t)}
          </span>
        ))}
      </div>

      {annotations.filter((a) => inView(a.time)).map((annotation) => (
        // On focus too, so the comment reads from the keyboard.
        <Tooltip key={annotation.id} title={annotation.text} placement="bottom" trigger={['hover', 'focus']}>
          <button
            type="button"
            className="player-marker"
            data-annotation={annotation.id}
            onPointerDown={(e) => e.preventDefault()}
            aria-label={`Annotation by ${annotation.initials} at ${label(annotation.time)}${annotation.drawing ? ', with a drawing' : ''}`}
            onClick={() => {
              onSeek(annotation.time);
              onAnnotationClick?.(annotation);
            }}
            style={{ left: x(annotation.time), background: annotation.color ?? tokens.markerBg }}
          >
            {annotation.initials}
            {annotation.drawing && (
              <span className="player-marker-badge" aria-hidden>
                <EditFilled />
              </span>
            )}
          </button>
        </Tooltip>
      ))}

      <div className="player-track">
        {ranges.map((range) => {
          // Partly past the left end, its label keeps to the part still in view.
          const hidden = Math.max(0, -px(range.left));
          const style = { left: x(range.left), width: `${((range.right - range.left) / span) * 100}%`, ...(hidden && { paddingInlineStart: 12 + hidden }) };
          // A picked clip shows its trim handles; a new clip's are the draggable ones below.
          const handles = range.state === 'selected' ? ['start', 'end'] : [];
          const content = (
            <>
              <span className="player-clip-label">{range.label}</span>
              {handles.map((side) => (
                <span key={side} className={`player-clip-handle player-clip-handle-${side}`} aria-hidden />
              ))}
            </>
          );
          return range.clip && onClipSelect ? (
            <button
              key={range.key}
              type="button"
              className="player-clip"
              data-state={range.state}
              data-dimmed={range.dimmed || undefined}
              tabIndex={range.dimmed ? -1 : undefined}
              aria-pressed={range.state === 'selected'}
              aria-label={`${range.label}, ${label(range.left)} to ${label(range.right)}`}
              onClick={() => onClipSelect(range.clip)}
              onDoubleClick={onClipOpen && (() => onClipOpen(range.clip))}
              style={style}
            >
              {content}
            </button>
          ) : range.key === 'draft' && onDraftMove ? (
            // The new clip: drag its body to move it whole, keeping its length; or arrow it a frame
            // at a time (Shift: a second).
            <div
              key={range.key}
              role="slider"
              tabIndex={0}
              className="player-clip player-clip-new"
              data-state={range.state}
              data-dragging={dragKind === 'move' || undefined}
              aria-label={`New clip, ${label(draft.start)} to ${label(draft.end)}`}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(draft.start - origin)}
              aria-valuetext={`${label(draft.start)} to ${label(draft.end)}`}
              style={style}
              // Moves by however far the pointer goes from where it took hold.
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                const at = timeAt(e.clientX);
                const from = draft.start;
                onDraftMove(from);
                beginDrag(e, 'move', (clientX) => onDraftMove(from + timeAt(clientX) - at));
              }}
              onKeyDown={(e) => {
                const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                if (!dir) return;
                e.preventDefault();
                e.stopPropagation();
                onDraftMove(draft.start + dir * (e.shiftKey ? 1 : frame));
              }}
            >
              {content}
            </div>
          ) : (
            <div key={range.key} className="player-clip" data-state={range.state} data-dimmed={range.dimmed || undefined} style={style}>
              {content}
            </div>
          );
        })}
        {edges.map((edge) => (
          // An end of the new clip: drag it, or arrow it a frame at a time (Shift: a second).
          <span
            key={edge}
            role="slider"
            tabIndex={0}
            className="player-trim"
            data-edge={edge}
            data-active={draft.edge === edge || undefined}
            aria-label={edge === 'start' ? 'Clip start' : 'Clip end'}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(draft[edge] - origin)}
            aria-valuetext={label(draft[edge])}
            style={{ left: x(draft[edge]) }}
            // Keeps where it was taken hold of within the handle, so it doesn't jump to the pointer.
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const offset = timeAt(e.clientX) - draft[edge];
              onDraftEdge(edge, draft[edge]);
              beginDrag(e, 'trim', (clientX) => onDraftEdge(edge, timeAt(clientX) - offset));
            }}
            onKeyDown={(e) => {
              const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
              if (!dir) return;
              e.preventDefault();
              e.stopPropagation();
              onDraftEdge(edge, draft[edge] + dir * (e.shiftKey ? 1 : frame));
            }}
          />
        ))}
      </div>

      {inView(currentTime) && (
        // Its 2px line is centred on the time, but stops 1px short of either end of the timeline:
        // there, it runs up the side of its time (which keeps inside) rather than half past it.
        <div
          className="player-playhead"
          style={{ left: x(currentTime), '--line-shift': `${Math.max(0, 1 - px(currentTime)) - Math.max(0, px(currentTime) - (width - 1))}px` }}
          aria-hidden
        >
          <TimeLabel
            className="player-playhead-time"
            at={px(currentTime)}
            width={width}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const offset = timeAt(e.clientX) - currentTime;
              beginDrag(e, 'scrub', (clientX) => onSeek(timeAt(clientX) - offset));
            }}
          >
            {label(currentTime)}
          </TimeLabel>
        </div>
      )}

      {/* The new clip's time being adjusted, over its handle; both while it's moved. */}
      {shownEdges.filter((edge) => inView(draft[edge])).map((edge) => (
        <div key={edge} className="player-trim-at" style={{ left: x(draft[edge]) }} aria-hidden>
          <TimeLabel className="player-trim-time" at={px(draft[edge])} width={width}>
            {label(draft[edge])}
          </TimeLabel>
        </div>
      ))}
    </div>
  );
}
