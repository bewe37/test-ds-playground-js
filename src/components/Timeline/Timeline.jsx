'use client';

import { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'react';
import { DeleteOutlined, EditFilled } from '@ant-design/icons';
import { Typography } from 'antd';
import { Dropdown } from '../Dropdown';
import { Chevron } from '../icons/Chevron';
import { Tooltip, tooltipStore } from '../Tooltip';
import { typography } from '../../theme';
import { formatTime } from '../time';
import { playerVars, usePlayerTokens } from '../playerTokens';
import './Timeline.css';

// Prism "Player / Controls", its zoomed timeline (68px): the ruler (20px: ticks every 10 seconds,
// annotation markers on its bottom edge), the clip track under it (44px), and the playhead through
// both. It shows a window of the match around the playhead (PlayerControls moves it on).

/**
 * @typedef {object} PlayerClip
 * @property {string} id
 * @property {number} start In seconds.
 * @property {number} end
 * @property {string} title e.g. "Kolisi carry": what the timeline shows on it.
 * @property {number} [index] Its number in the playlist (3): kept off the timeline, where clips are placed by
 *   time and the playlist's order reads as out of sequence; screen readers hear it, to find it in the playlist by.
 * @property {string} [label] Older apps' "3 · Kolisi carry", used when there's no title.
 */

/**
 * @typedef {object} TimelineMark A moment on the track, drawn as a thin tick: where it is matters, not how long.
 * @property {string} id
 * @property {number} time In seconds.
 * @property {string} label What it is, shown on hover ("Tackle").
 * @property {boolean} [live] Still being made (an event waiting for its tag): in the new clip's green.
 */

// What a clip's called on the timeline, and its playlist number for the tooltip ("#3 · ").
const nameOf = (clip) => clip.title ?? clip.label ?? '';
const numberOf = (clip) => (clip.index != null ? `#${clip.index} · ` : '');

/**
 * @typedef {object} PlayerAnnotation
 * @property {string} id
 * @property {number} time In seconds.
 * @property {string} initials Of its author.
 * @property {string} [color] The author's fill; the marker blue otherwise.
 * @property {boolean} [drawing] It has a drawing as well as the comment.
 * @property {string} [text] The comment, shown on hover.
 * @property {string} [note] The note as typed, where `text` stands in for one ("Drawing", "Voice note"): what changing it starts from.
 * @property {import('./AnnotationDrawing').AnnotationShape[]} [shapes] The drawing, shown over the video on its frame.
 * @property {import('./HoldControl').Hold} [hold] What playback does when it reaches it: stops on its frame for that long, or plays on.
 * @property {boolean} [editable] The viewer's own: it can be changed (with onAnnotationChange) and deleted.
 */

const TICK = 10;

// A tick's time fades out under the playhead's time (or a new clip's): that close to it, in px (half
// a label and half the playhead's, and a little room).
const COVER = 44;
// …and under an annotation marker (half its 24px dot and half a label), and where half of it would
// be past either end of the timeline, rather than cut off there.
const MARKER_COVER = 32;
const LABEL_HALF = 18;

// Dragging into the last EDGE px at either end (or past it) scrolls the timeline that way, faster the
// further out, up to MAX_PAN px a frame.
const EDGE = 24;
const MAX_PAN = 12;

// Overlapping clips go on lanes, as tracks in an editor: one 36px clip on its own; with overlaps,
// LANE px each, LANE_GAP apart, up to MAX_LANES. More overlap than that collapses into a stack on the
// last lane (one chip, "2 Maul try, Conversion", that opens a list of them), so the track never grows
// past MAX_LANES and no clip is drawn over another.
const LANE = 28;
// Odd, so the line between two lanes sits on a whole pixel with 2px either side.
const LANE_GAP = 5;
const MAX_LANES = 3;
// Room a stack needs beside the clip picked out of it to keep showing its "+N".
const STACK_COUNT_ROOM = 36;

// A new clip's end (or the whole clip, moved) snaps to the playhead, another clip's edge or an
// annotation within this many px, and a guide shows where. Alt holds it off.
const SNAP = 6;

// Tick steps, in seconds: the finest one at least minTick that leaves TICK_GAP px between labels.
// Below a second they're whole frames (1, 2, 5 and 10 of them), as in an editor's timeline.
const SECOND_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
const FRAME_STEPS = [1, 2, 5, 10];
const TICK_GAP = 80;
// Frames get a tick of their own once they're this far apart, and times then show the frame.
const FRAME_TICK_GAP = 6;

// A time over the timeline, centred on its point but kept inside the timeline at either end.
// Right-click on one of your annotations (its marker, or its initials beside the playhead): Delete,
// in the menu the comments' own Delete uses.
function AnnotationMenu({ onDelete, disabled, children }) {
  return (
    <Dropdown
      trigger={['contextMenu']}
      disabled={disabled}
      onOpenChange={(open) => open && tooltipStore.hide()}
      menu={{ items: [{ key: 'delete', icon: <DeleteOutlined />, label: 'Delete annotation', danger: true }], onClick: onDelete }}
    >
      {children}
    </Dropdown>
  );
}

function TimeLabel({ at, width, className, children, onPointerDown, ...rest }) {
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
    <span ref={ref} className={className} style={{ '--nudge': `${nudge}px` }} onPointerDown={onPointerDown} {...rest}>
      {children}
    </span>
  );
}

// The whole match, zoomed in, as a strip under the track (in the bar's bottom padding, so nothing
// moves as it comes and goes): its clips, the playhead, and the part in view. Drag the part in view
// to look elsewhere, or press anywhere on the strip to bring that moment into the middle and drag on
// from there. It moves the view, not the playhead.
function Overview({ duration, start, span, currentTime, clips, draft, shown, onPan, latest, onDragChange }) {
  const ref = useRef(null);
  const pct = (t) => `${(Math.min(duration, Math.max(0, t)) / duration) * 100}%`;
  const onPointerDown = (e) => {
    if (e.button !== 0 || !shown) return;
    e.preventDefault();
    e.stopPropagation();
    const box = ref.current.getBoundingClientRect();
    const timeAtX = (clientX) => ((clientX - box.left) / box.width) * duration;
    const { start: from, span: width } = latest.current;
    // Pressed outside the part in view: it comes to be centred there first.
    const pressed = timeAtX(e.clientX);
    const target = pressed >= from && pressed <= from + width ? from : pressed - width / 2;
    if (target !== from) onPan(target - from);
    const grab = pressed - target;
    const onMove = (event) => onPan(timeAtX(event.clientX) - grab - latest.current.start);
    const stop = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      delete document.documentElement.dataset.playerDrag;
      onDragChange(false);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    document.documentElement.dataset.playerDrag = 'pan';
    onDragChange(true);
  };
  return (
    <div ref={ref} className="player-overview" data-shown={shown || undefined} aria-hidden onPointerDown={onPointerDown}>
      {clips.map((clip) => (
        <span key={clip.id} className="player-overview-clip" style={{ left: pct(clip.start), width: pct(clip.end - clip.start) }} />
      ))}
      {draft && <span className="player-overview-clip" data-draft style={{ left: pct(draft.start), width: pct(draft.end - draft.start) }} />}
      <span className="player-overview-window" style={{ left: pct(start), width: pct(span) }} />
      <span className="player-overview-playhead" style={{ left: pct(currentTime) }} />
    </div>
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
 * @param {TimelineMark[]} [props.marks] Ticks on the track; pressing one seeks to it.
 * @param {{ start: number, end: number, label: string } | null} [props.marking] A clip being marked as it plays: from its start to
 *   the playhead, growing.
 * @param {{ start: number, end: number, key: number } | null} [props.made] The clip just made, lit for a moment where it landed.
 * @param {{ start: number, end: number, edge: 'start' | 'end' | 'move' | null, label: string }} [props.draft] The clip being made: its In and Out, and what's being adjusted (an end, the whole clip, or nothing yet).
 * @param {(edge: 'start' | 'end', time: number) => void} [props.onDraftEdge] Moves an end of the new clip: its handles drag, and arrow a frame at a time.
 * @param {(start: number) => void} [props.onDraftMove] Moves the whole new clip, keeping its length: it drags by its body, and arrows a frame at a time.
 * @param {number} [props.frame] A frame's length, in seconds.
 * @param {(direction: 1 | -1) => void} [props.onZoom] Ctrl/⌘ + wheel over the timeline: 1 zooms in.
 * @param {string} [props.selectedClipId]
 * @param {boolean} [props.editLength] Over an end being dragged, show the clip's new length rather than where the end is (clip mode).
 * @param {(id: string, edge: 'start' | 'end', time: number) => void} [props.onClipEdge] Makes the picked clip's ends live: they
 *   drag (snapping as a new clip's do) and arrow a frame at a time, to change how long it is.
 * @param {(time: number) => void} props.onSeek
 * @param {(clip: PlayerClip) => void} [props.onClipSelect] Makes clips pressable; without it they're just shown, and scrubbing goes on over them.
 * @param {(clip: PlayerClip) => void} [props.onClipOpen] On double-click.
 * @param {() => void} [props.onTrackPress] The empty track was pressed (not a clip, and not the ruler): lets go of a picked clip,
 *   as clicking off a clip in an editor does. Pressing the ruler only scrubs, so a picked clip keeps its handles.
 * @param {(annotation: PlayerAnnotation) => void} [props.onAnnotationClick]
 * @param {string} [props.selectedAnnotationId] The annotation the video's paused on. Under the playhead, its marker joins
 *   the playhead's time ("JM 0:07") rather than hiding behind it.
 * @param {(annotation: PlayerAnnotation) => void} [props.onAnnotationDelete] Makes `editable` annotations deletable: right-click
 *   the marker (or its initials beside the playhead), or Delete / Backspace on it.
 * @param {(dragging: boolean) => void} [props.onDragChange] A drag on the timeline started or ended (scrubbing, or a new clip's end
 *   or body): the window only moves by `onPan` meanwhile.
 * @param {(seconds: number) => void} [props.onPan] Scroll the window by this much: dragging at either end, or a sideways
 *   wheel or trackpad swipe. Without it (clip mode), the window holds still.
 * @param {boolean} [props.overview] Zoomed in, show the whole match in a strip under the track: its clips, the playhead,
 *   and the part in view, which drags (or a press moves it) to look elsewhere. Needs onPan.
 * @param {object} [props.tokens] The Player tokens (the theme's, by default).
 */
export function Timeline({
  currentTime,
  duration,
  start,
  span,
  origin = 0,
  minTick = TICK,
  clips,
  annotations,
  marks = [],
  marking = null,
  made = null,
  draft,
  onDraftEdge,
  onDraftMove,
  frame = 1 / 25,
  startRange = [0, Infinity],
  onZoom,
  selectedClipId,
  onClipEdge,
  editLength = false,
  onSeek,
  onClipSelect,
  onClipOpen,
  onTrackPress,
  onAnnotationClick,
  selectedAnnotationId,
  onAnnotationDelete,
  onDragChange,
  onPan,
  overview = false,
  tokens: tokensProp,
}) {
  const { token: themeToken, tokens: themeTokens } = usePlayerTokens();
  const tokens = tokensProp ?? themeTokens;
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
  // A clip's box, on whole pixels: its 1px edge then lands on one row of pixels rather than smearing
  // across two. (Before the timeline's measured, in percent.)
  const place = (from, to) => {
    if (!width) return { left: x(from), width: `${((to - from) / span) * 100}%` };
    const left = Math.round(px(from));
    return { left, width: Math.round(px(to)) - left };
  };

  // The latest window and handlers, for the wheel listener and the edge-scroll loop.
  const latest = useRef(null);
  useLayoutEffect(() => {
    latest.current = { start, span, onZoom, onPan, currentTime };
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
  // Scrubbing held past an end, the timeline scrolls on smoothly but the video can only stand on whole
  // frames: the time snaps, a frame (31px at the closest zoom) at a time, while the window slides a few px
  // each frame. Drawn at its time, the playhead would slide off the end and vanish until the next frame
  // came into view, over and over. So while it's held there it's pinned to that end, the ruler moving
  // under it and its time counting frames; let go, the window moves by what's left of a frame, so the
  // line stays where it is.
  const [pinned, setPinned] = useState(null);
  const endDrag = () => {
    const current = drag.current;
    if (!current) return;
    if (current.pinned) {
      const { onPan: pan, start: from, span: shown, currentTime: at } = latest.current;
      pan?.(at - (current.pinned === 'end' ? from + shown : from));
      setPinned(null);
    }
    current.stop();
    drag.current = null;
    setDragKind(null);
    setSnapAt(null);
    setEditing(null);
    onDragChange?.(false);
  };
  const beginDrag = (e, kind, apply) => {
    e.preventDefault();
    e.stopPropagation();
    const current = { apply, kind, x: e.clientX, alt: e.altKey, frame: 0, pinned: null };
    const onMove = (event) => {
      current.x = event.clientX;
      current.alt = event.altKey;
      current.apply(event.clientX, current.alt);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    // The drag's cursor on the whole page while it's on (the two arrows to scrub or trim, a closed
    // hand to move a clip), so it doesn't flick back to the pointer as it leaves the timeline.
    document.documentElement.dataset.playerDrag = kind;
    current.stop = () => {
      cancelAnimationFrame(current.frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      delete document.documentElement.dataset.playerDrag;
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
          current.apply(current.x, current.alt);
        }
      }
      // Scrubbing, the playhead pins to the end being scrolled past (see pinned).
      if (current.kind === 'scrub') {
        const side = over && pan ? (over < 0 ? 'start' : 'end') : null;
        if (side !== current.pinned) {
          current.pinned = side;
          setPinned(side);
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

  // Your own annotations can be deleted.
  const canDelete = (annotation) => Boolean(onAnnotationDelete && annotation?.editable);

  // A saved clip, picked: its ends are live (no new clip being made meanwhile). `editing` is the end
  // being dragged, whose time shows over it.
  const editable = onClipEdge && !draft ? clips.find((c) => c.id === selectedClipId) : undefined;
  const [editing, setEditing] = useState(null);

  // Snapping a new clip's ends: to the nearest of these within SNAP px (by the window as it is now,
  // mid-drag), unless Alt is held. The guide marks the time it snapped to.
  const [snapAt, setSnapAt] = useState(null);
  // Not the clip being changed: its own ends are what's moving.
  const snapTargets = (withPlayhead, except) => [
    ...(withPlayhead ? [currentTime] : []),
    ...clips.filter((c) => c.id !== except).flatMap((c) => [c.start, c.end]),
    ...annotations.map((a) => a.time),
  ];
  const nearest = (times, targets) => {
    const { start: from, span: shown } = latest.current;
    const toPx = (t) => ((t - from) / shown) * width;
    let best = null;
    for (const [i, t] of times.entries())
      for (const target of targets) {
        const d = Math.abs(toPx(t) - toPx(target));
        if (d < SNAP && (!best || d < best.d)) best = { d, i, target };
      }
    return best;
  };
  const snapEdge = (time, alt, except) => {
    const hit = alt ? null : nearest([time], snapTargets(true, except));
    setSnapAt(hit ? hit.target : null);
    return hit ? hit.target : time;
  };
  // Moving the whole clip, either end can snap (the playhead goes along with it, so it's no target).
  const snapMove = (from, alt) => {
    const length = draft.end - draft.start;
    const hit = alt ? null : nearest([from, from + length], snapTargets(false));
    setSnapAt(hit ? hit.target : null);
    return hit ? hit.target - (hit.i ? length : 0) : from;
  };

  // Hovering the ruler or the empty track: a faint line and time where a press would land, on a
  // whole frame. Not over a clip, marker or handle (a press there does something else), not near the
  // playhead (its own time is there), and not while dragging.
  const [hover, setHover] = useState(null);
  const pressable = 'button.player-clip, .player-clip-new, .player-marker, .player-trim, .player-playhead-time, .player-overview';
  const onHover = (e) => {
    if (drag.current || e.pointerType === 'touch' || e.target.closest(pressable)) return setHover(null);
    setHover(Math.round(timeAt(e.clientX) / frame) * frame);
  };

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
  // Clear of the playhead's time, of the time of a new clip's end being adjusted, of the annotation
  // markers, and whole: one that would run off an end fades out instead.
  // Where the playhead's drawn: its time, or the end it's pinned to while scrubbing past it.
  const headAt = pinned === 'end' ? end : pinned === 'start' ? start : currentTime;
  const selectedAnnotation = annotations.find((a) => a.id === selectedAnnotationId);
  // The bubble beside the playhead's time: the annotation it's on, or the last one, while it leaves.
  const [shownAuthor, setShownAuthor] = useState(null);
  if (selectedAnnotation && selectedAnnotation !== shownAuthor) setShownAuthor(selectedAnnotation);
  // The playhead's time is wider with an author beside it, so it clears more room.
  const headCover = COVER + (selectedAnnotation ? 22 : 0);
  const hoverShown = hover !== null && !dragKind && inView(hover) && Math.abs(px(hover) - px(currentTime)) >= headCover;
  const editedAt = editable && editing && Math.abs(editable[editing] - currentTime) >= frame / 2 ? editable[editing] : null;
  const covered = [...shownEdges.map((edge) => draft[edge]), ...(editedAt !== null ? [editedAt] : []), ...(hoverShown ? [hover] : [])].filter(inView);
  const marked = annotations.map((a) => a.time).filter(inView);
  // Times with their frame are wider, so they clear more room.
  const wide = showFrames || step < 1 ? 7 : 0;
  const cover = COVER + wide * 2;
  const isCovered = (t) => {
    const at = px(t);
    return (
      at < LABEL_HALF + wide ||
      at > width - LABEL_HALF - wide ||
      (inView(headAt) && Math.abs(at - px(headAt)) < headCover + wide * 2) ||
      covered.some((c) => Math.abs(at - px(c)) < cover) ||
      marked.some((m) => Math.abs(at - px(m)) < MARKER_COVER + wide)
    );
  };

  // Clips that overlap go on lanes, as tracks in an editor: each clip on the first lane that's free
  // where it starts. Worked out over the whole match, not what's in view, so the lanes (and the
  // track's height) don't change as the timeline scrolls or zooms: only when a clip made or changed
  // overlaps another, or stops overlapping.
  const { lanes, laneCount, stacks, stackOf } = useMemo(() => {
    const placed = new Map();
    const laneEnds = [];
    const sorted = [...clips].sort((a, b) => a.start - b.start || b.end - a.end);
    for (const c of sorted) {
      let lane = laneEnds.findIndex((laneEnd) => laneEnd <= c.start);
      if (lane < 0) lane = laneEnds.push(c.end) - 1;
      else laneEnds[lane] = c.end;
      placed.set(c.id, lane);
    }
    // The last lane and those past it: the clips there that overlap (in a chain, so a clip on the
    // last lane, one past it, and the next on the last lane are one) gather into a stack, spanning
    // them. A clip alone there stays an ordinary clip.
    const last = MAX_LANES - 1;
    const runs = [];
    for (const c of sorted.filter((clip) => placed.get(clip.id) >= last)) {
      const run = runs.at(-1);
      if (run && c.start < run.end) {
        run.clips.push(c);
        run.end = Math.max(run.end, c.end);
      } else runs.push({ start: c.start, end: c.end, clips: [c] });
      placed.set(c.id, last);
    }
    const stacked = runs.filter((run) => run.clips.length > 1).map((run) => ({ ...run, key: run.clips.map((c) => c.id).join(' ') }));
    const of = new Map(stacked.flatMap((stack) => stack.clips.map((c) => [c.id, stack])));
    return { lanes: placed, laneCount: Math.max(1, Math.min(MAX_LANES, laneEnds.length)), stacks: stacked, stackOf: of };
  }, [clips]);
  // A lane's top and height in the track. One lane: the clip's own 36px (its CSS). More: LANE each.
  const laneBox = (id) => {
    if (laneCount === 1) return null;
    const lane = id === undefined ? 0 : (lanes.get(id) ?? 0);
    return { top: 4 + lane * (LANE + LANE_GAP), height: LANE, depth: laneCount };
  };
  // The track grows by a lane for each, from its 44px: 4px in, the lanes, 4px out.
  const trackHeight = laneCount === 1 ? 44 : 8 + laneCount * LANE + (laneCount - 1) * LANE_GAP;
  // The clip pointed at in a stack's open list.
  const [stackPreview, setStackPreview] = useState(null);
  const isMade = (left, right) => made && Math.abs(made.start - left) < 1e-6 && Math.abs(made.end - right) < 1e-6;

  const ranges = [
    // A clip in a stack is drawn by the stack, unless it's the one picked: that one comes to the
    // front of it (with its handles), the rest staying behind as "+N".
    ...clips
      .filter((clip) => !stackOf.has(clip.id) || clip.id === selectedClipId)
      .map((clip) => ({
        key: clip.id,
        clip,
        left: clip.start,
        right: clip.end,
        // Shown only (a clip open on its own) it's the whole timeline, so it's always the one playing.
        state: clip.id === selectedClipId ? 'selected' : !onClipSelect || (currentTime >= clip.start && currentTime < clip.end) ? 'active' : 'default',
        label: nameOf(clip),
        number: numberOf(clip),
        // While a new clip is being set, the others stay in sight for reference, but step back.
        dimmed: Boolean(draft),
        front: stackOf.has(clip.id),
      })),
    ...(draft ? [{ key: 'draft', left: draft.start, right: draft.end, state: 'draft-set', label: draft.label }] : []),
    ...(marking ? [{ key: 'marking', left: marking.start, right: marking.end, state: 'marking', label: marking.label }] : []),
  ].filter((r) => r.right >= start && r.left <= end);
  const edges = draft && onDraftEdge ? ['start', 'end'].filter((edge) => inView(draft[edge])) : [];

  return (
    <div
      ref={ref}
      className="player-timeline"
      data-lanes={laneCount > 1 ? laneCount : undefined}
      // Its colours set on itself, so it works outside the player's bar too. Taller by a lane for each,
      // past the first (the ruler's 24px, then the track).
      style={{
        ...playerVars(themeToken, tokens),
        fontFamily: themeToken.fontFamily,
        fontWeight: themeToken.fontWeightNormal,
        letterSpacing: typography.style.letterSpacing,
        height: 24 + trackHeight,
      }}
      role="slider"
      tabIndex={0}
      aria-label="Timeline"
      aria-valuemin={0}
      aria-valuemax={Math.round(origin ? span : duration)}
      aria-valuenow={Math.round(currentTime - origin)}
      aria-valuetext={label(currentTime)}
      // Press anywhere on the ruler or the empty track and drag to scrub.
      onPointerDown={(e) => {
        if (e.button !== 0 || e.target.closest('button.player-clip, .player-clip-new, .player-marker, .player-trim, .player-overview')) return;
        setHover(null);
        if (e.target.matches('.player-track, .player-lane-line')) onTrackPress?.();
        onSeek(timeAt(e.clientX));
        beginDrag(e, 'scrub', (clientX) => onSeek(timeAt(clientX)));
      }}
      onPointerMove={onHover}
      onPointerLeave={() => setHover(null)}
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
          showFrames ? { backgroundSize: `${framePx}px 3px`, backgroundPositionX: `${px(Math.ceil(start / frame) * frame)}px` } : { backgroundImage: 'none' }
        }
      >
        {/* The ends fade (see the CSS), and a tick under the playhead's time fades out, as in Figma. */}
        {ticks.map((t) => (
          <span key={Math.round(t * fps)} className="player-tick" data-covered={isCovered(t) || undefined} style={{ left: x(t) }}>
            {label(t)}
          </span>
        ))}
      </div>

      {annotations
        .filter((a) => inView(a.time))
        .map((annotation) => {
          const marker = (
            // On focus too, so the comment reads from the keyboard.
            <Tooltip key={annotation.id} title={annotation.text} placement="bottom">
              <button
                type="button"
                className="player-marker"
                data-annotation={annotation.id}
                data-selected={annotation.id === selectedAnnotationId || undefined}
                aria-current={annotation.id === selectedAnnotationId || undefined}
                onPointerDown={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if (!canDelete(annotation) || (e.key !== 'Delete' && e.key !== 'Backspace')) return;
                  e.preventDefault();
                  e.stopPropagation();
                  onAnnotationDelete(annotation);
                }}
                aria-label={`Annotation by ${annotation.initials} at ${label(annotation.time)}${annotation.drawing ? ', with a drawing' : ''}${canDelete(annotation) ? '. Delete removes it' : ''}`}
                // Picks it: the video goes to its frame (and stops there, see PlayerControls).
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
          );
          return canDelete(annotation) ? (
            <AnnotationMenu key={annotation.id} onDelete={() => onAnnotationDelete(annotation)}>
              {marker}
            </AnnotationMenu>
          ) : (
            marker
          );
        })}

      <div className="player-track">
        {/* Lanes ruled apart, a line in each gap. */}
        {Array.from({ length: laneCount - 1 }, (_, i) => (
          <span key={i} className="player-lane-line" style={{ top: 4 + (i + 1) * (LANE + LANE_GAP) - (LANE_GAP + 1) / 2 }} aria-hidden />
        ))}
        {marks
          .filter((mark) => inView(mark.time))
          .map((mark) => (
            <Tooltip key={mark.id} title={`${mark.label} · ${formatTime(mark.time - origin)}`}>
              <button
                type="button"
                className="player-mark"
                data-live={mark.live || undefined}
                style={{ left: width ? Math.round(px(mark.time)) : x(mark.time) }}
                aria-label={`${mark.label} at ${formatTime(mark.time - origin)}`}
                // Its own press, not the start of a scrub: it seeks to its moment.
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onSeek(mark.time)}
              />
            </Tooltip>
          ))}
        {stacks
          .filter((stack) => stack.end >= start && stack.start <= end)
          .map((stack) => {
            const count = stack.clips.length;
            const names = stack.clips.map(nameOf).join(', ');
            // One picked from it is drawn in front (see ranges); the stack keeps the "+N" where it shows.
            const front = stack.clips.find((c) => c.id === selectedClipId);
            const room = front && { before: px(front.start) - px(stack.start), after: px(stack.end) - px(front.end) };
            const countAt = !front ? 'start' : room.before >= STACK_COUNT_ROOM ? 'start' : room.after >= STACK_COUNT_ROOM ? 'end' : null;
            const box = laneBox(stack.clips[0].id);
            // Pointing at a clip in the list shows where it is in the stack (see stackPreview below).
            const preview = (c) => ({ onMouseEnter: () => setStackPreview(c.id), onMouseLeave: () => setStackPreview((id) => (id === c.id ? null : id)) });
            return (
              <Dropdown
                key={stack.key}
                // Its rows preview their clip on hover, over the timeline: a menu, never a sheet.
                sheet={false}
                placement="topLeft"
                disabled={Boolean(draft)}
                rootClassName="player-stack-menu"
                onOpenChange={(open) => {
                  if (!open) setStackPreview(null);
                }}
                menu={{
                  items: [
                    {
                      type: 'group',
                      label: `${count} clips`,
                      children: stack.clips.map((c) => ({
                        key: c.id,
                        ...preview(c),
                        label: (
                          // Double-click opens it, as on the timeline.
                          <span className="player-stack-item" onDoubleClick={onClipOpen && (() => onClipOpen(c))}>
                            <span className="player-stack-item-name">{nameOf(c)}</span>
                            {/* Out in the dropdown, past the player's variables: antd's secondary text. */}
                            <Typography.Text type="secondary" className="player-stack-item-time">
                              {label(c.start)} – {label(c.end)}
                            </Typography.Text>
                          </span>
                        ),
                      })),
                    },
                  ],
                  selectable: true,
                  selectedKeys: front ? [front.id] : [],
                  // Picks it (and the playhead goes to its start); picking the one already picked keeps it.
                  onClick: ({ key }) => {
                    setStackPreview(null);
                    const c = stack.clips.find((clip) => clip.id === key);
                    if (c && c.id !== selectedClipId) onClipSelect?.(c);
                  },
                }}
              >
                <button
                  type="button"
                  className="player-clip player-clip-stack"
                  data-dimmed={draft ? true : undefined}
                  data-compact={((stack.end - stack.start) / span) * width < 28 || undefined}
                  data-lanes={box?.depth}
                  data-count-at={countAt ?? undefined}
                  tabIndex={draft ? -1 : undefined}
                  aria-label={`${count} overlapping clips: ${names}`}
                  style={{ ...place(stack.start, stack.end), ...(box && { top: box.top, height: box.height }) }}
                >
                  {countAt && <span className="player-stack-count">{front ? `+${count - 1}` : count}</span>}
                  {!front && <span className="player-clip-label">{names}</span>}
                  {!front && <Chevron className="player-stack-chevron" />}
                </button>
              </Dropdown>
            );
          })}
        {/* The clip pointed at in a stack's list, outlined where it sits in the stack: its own span, so
            "5 · test" and "7 · Clip 7" read as different stretches of it before one's picked. */}
        {(() => {
          const c = stackPreview && stackOf.get(stackPreview)?.clips.find((clip) => clip.id === stackPreview);
          const box = c && laneBox(c.id);
          if (!c) return null;
          return <span className="player-stack-preview" aria-hidden style={{ ...place(c.start, c.end), ...(box && { top: box.top, height: box.height }) }} />;
        })()}
        {ranges.map((range) => {
          // Partly past either end, it runs off with its label, as the rest of the timeline does.
          const style = place(range.left, range.right);
          // Narrower than its padding (zoomed far out, a whole match of them), a clip is drawn at its
          // true width, a sliver, rather than swelling to 24px and burying its neighbours.
          const compact = ((range.right - range.left) / span) * width < 28;
          // On its lane; a new clip, or one being marked, on the first.
          const box = laneBox(range.clip?.id);
          if (box) Object.assign(style, { top: box.top, height: box.height });
          // A picked clip shows its trim handles: drawn on it, or (editable) the live ones below.
          const handles = range.state === 'selected' && !editable ? ['start', 'end'] : [];
          const content = (
            <>
              <span className="player-clip-label">{range.label}</span>
              {handles.map((side) => (
                <span key={side} className={`player-clip-handle player-clip-handle-${side}`} aria-hidden />
              ))}
            </>
          );
          return range.clip && onClipSelect ? (
            // Its name on hover: the label is gone once it's narrow, as most are zoomed out. Just the name: where
            // it runs is plain from where it sits, and its playlist number is the screen reader's (aria-label).
            <Tooltip key={range.key} title={range.label} disabled={range.dimmed}>
              <button
                type="button"
                className="player-clip"
                data-state={range.state}
                data-dimmed={range.dimmed || undefined}
                data-compact={compact || undefined}
                data-lanes={box?.depth}
                data-front={range.front || undefined}
                data-made={isMade(range.left, range.right) ? made.key : undefined}
                tabIndex={range.dimmed ? -1 : undefined}
                aria-pressed={range.state === 'selected'}
                aria-label={`${range.number}${range.label}, ${label(range.left)} to ${label(range.right)}`}
                // The second click of a double-click is the open's, not another pick: otherwise a picked clip
                // would be let go and picked again, its playhead sent back to its start, before it opened.
                onClick={(e) => {
                  if (e.detail < 2) onClipSelect(range.clip);
                }}
                onDoubleClick={onClipOpen && (() => onClipOpen(range.clip))}
                style={style}
              >
                {content}
              </button>
            </Tooltip>
          ) : range.key === 'draft' && onDraftMove ? (
            // The new clip: drag its body to move it whole, keeping its length; or arrow it a frame
            // at a time (Shift: a second).
            <div
              key={range.key}
              role="slider"
              tabIndex={0}
              className="player-clip player-clip-new"
              data-state={range.state}
              data-compact={compact || undefined}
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
                beginDrag(e, 'move', (clientX, alt) => onDraftMove(snapMove(from + timeAt(clientX) - at, alt)));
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
            <div
              key={range.key}
              className="player-clip"
              data-state={range.state}
              data-dimmed={range.dimmed || undefined}
              data-compact={compact || undefined}
              data-lanes={box?.depth}
              style={style}
            >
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
            // On the first lane, with the new clip, when the match has lanes.
            style={{ left: x(draft[edge]), ...(laneBox() && { top: laneBox().top, bottom: 'auto', height: laneBox().height }) }}
            data-lanes={laneBox()?.depth}
            // Keeps where it was taken hold of within the handle, so it doesn't jump to the pointer.
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const offset = timeAt(e.clientX) - draft[edge];
              onDraftEdge(edge, draft[edge]);
              beginDrag(e, 'trim', (clientX, alt) => onDraftEdge(edge, snapEdge(timeAt(clientX) - offset, alt)));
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
        {editable &&
          ['start', 'end']
            .filter((edge) => inView(editable[edge]))
            .map((edge) => (
              // An end of the picked clip: drag it, or arrow it a frame at a time (Shift: a second).
              <span
                key={`clip-${edge}`}
                role="slider"
                tabIndex={0}
                className="player-trim"
                data-owner="clip"
                data-edge={edge}
                data-active={editing === edge || undefined}
                data-lanes={laneBox(editable.id)?.depth}
                aria-label={`${nameOf(editable)} ${edge === 'start' ? 'start' : 'end'}`}
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(editable[edge] - origin)}
                aria-valuetext={label(editable[edge])}
                // On its lane, if it has one.
                style={{
                  left: x(editable[edge]),
                  ...(laneBox(editable.id) && { top: laneBox(editable.id).top, bottom: 'auto', height: laneBox(editable.id).height }),
                }}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  const offset = timeAt(e.clientX) - editable[edge];
                  setEditing(edge);
                  beginDrag(e, 'trim', (clientX, alt) => onClipEdge(editable.id, edge, snapEdge(timeAt(clientX) - offset, alt, editable.id)));
                }}
                onKeyDown={(e) => {
                  const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                  if (!dir) return;
                  e.preventDefault();
                  e.stopPropagation();
                  onClipEdge(editable.id, edge, editable[edge] + dir * (e.shiftKey ? 1 : frame));
                }}
              />
            ))}
      </div>

      {hoverShown && (
        <div className="player-hover" style={{ left: x(hover) }} aria-hidden>
          <TimeLabel className="player-hover-time" at={px(hover)} width={width}>
            {label(hover)}
          </TimeLabel>
        </div>
      )}

      {snapAt !== null && inView(snapAt) && <div className="player-snap" style={{ left: x(snapAt) }} aria-hidden />}

      {inView(headAt) && (
        // Its 2px line is centred on the time, but stops 1px short of either end of the timeline:
        // there, it runs up the side of its time (which keeps inside) rather than half past it.
        <div
          className="player-playhead"
          style={{ left: x(headAt), '--line-shift': `${Math.max(0, 1 - px(headAt)) - Math.max(0, px(headAt) - (width - 1))}px` }}
          aria-hidden
        >
          <TimeLabel
            className="player-playhead-time"
            data-author={selectedAnnotation ? true : undefined}
            at={px(headAt)}
            width={width}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              const offset = timeAt(e.clientX) - currentTime;
              beginDrag(e, 'scrub', (clientX) => onSeek(timeAt(clientX) - offset));
            }}
          >
            {/* Paused on an annotation, its marker joins the time as its author's bubble: the pill widens
                and the bubble grows in (see the CSS). Kept after it's left (or deleted), so it can shrink back
                out. Right-click it to delete one of yours, as on the marker. */}
            {shownAuthor && (
              <span className="player-playhead-author-slot" aria-hidden>
                <AnnotationMenu disabled={!canDelete(selectedAnnotation)} onDelete={() => onAnnotationDelete(selectedAnnotation)}>
                  <span className="player-playhead-author" style={{ background: shownAuthor.color ?? tokens.markerBg }}>
                    {shownAuthor.initials}
                  </span>
                </AnnotationMenu>
              </span>
            )}
            {label(currentTime)}
          </TimeLabel>
        </div>
      )}

      {overview && onPan && duration > 0 && (
        <Overview
          duration={duration}
          start={start}
          span={span}
          currentTime={currentTime}
          clips={clips}
          draft={draft ?? marking}
          shown={span < duration - frame}
          onPan={onPan}
          latest={latest}
          onDragChange={(on) => {
            setDragKind(on ? 'pan' : null);
            onDragChange?.(on);
          }}
        />
      )}

      {/* The picked clip's end being dragged, its time over it. */}
      {editedAt !== null && inView(editedAt) && (
        <div className="player-trim-at" style={{ left: x(editedAt) }} aria-hidden>
          <TimeLabel className="player-trim-time player-edit-time" at={px(editedAt)} width={width}>
            {/* In clip mode (the clip is the timeline, counted from its start) its new length means more
                than where the end is. */}
            {editLength ? formatTime(editable.end - editable.start) : label(editedAt)}
          </TimeLabel>
        </div>
      )}

      {/* The new clip's time being adjusted, over its handle; both while it's moved. */}
      {shownEdges
        .filter((edge) => inView(draft[edge]))
        .map((edge) => (
          <div key={edge} className="player-trim-at" style={{ left: x(draft[edge]) }} aria-hidden>
            <TimeLabel className="player-trim-time" at={px(draft[edge])} width={width}>
              {label(draft[edge])}
            </TimeLabel>
          </div>
        ))}
    </div>
  );
}
