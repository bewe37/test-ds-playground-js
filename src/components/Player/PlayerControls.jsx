'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FormatPainterOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  MutedOutlined,
  ScissorOutlined,
  SettingOutlined,
  SoundOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons';
import { Button } from 'antd';
import { Dropdown } from '../Dropdown';
import { Chevron, submenuArrow } from '../icons/Chevron';
import { Tooltip } from '../Tooltip';
import { typography } from '../../theme';
import { formatTime } from '../time';
import { KeyboardShortcut } from '../KeyboardShortcut';
import { AnnotationView } from './AnnotationDrawing';
import { AnnotationSession } from './Annotator';
import { CentredAnchor } from './CentredAnchor';
import { SaveClipCard } from './SaveClipCard';
import { Timeline } from '../Timeline';
import { Transport } from '../Transport';
import { annotationVars, playerVars, usePlayerTokens } from '../playerTokens';
import './Player.css';

// Prism "Player / Controls" (Figma 26245:83042): the bar under the video. Two fixed rows in every
// state, so nothing above it ever moves: the controls (48px: annotate and clip, then the time;
// the transport, centred; the player's options) and the zoomed timeline (68px). Clipping marks In
// and Out with the Clip button or I; the Save clip card then floats above the bar to name it. In a
// clip, Annotation (C) draws on the paused frame: the drawing goes over the video, and the
// annotation card ("Player / Annotation card") floats above the bar, as Save clip does.

const defaultRates = [0.5, 1, 1.5, 2];

// Narrower than this, Annotation, Comment and Clip drop their labels (names and keys move to their
// tooltips), so the time keeps clear of the transport.
const compactBelow = 1240;
// Narrower still, the bar sheds what has a key of its own, rather than squeezing its buttons: the zoom
// buttons (- and =, or Ctrl/⌘ + scroll), then the one-second steps (← and →).
const noZoomBelow = 1000;
const noSecondStepsBelow = 840;

// The full match's zoom levels: seconds across the timeline, from frames apart out to the whole match.
const zooms = [2, 5, 10, 30, 60, 120, 300, 600, 1800, Infinity];
// The shortest a new clip can be, and how long one starts out.
const minClip = 0.5;
const defaultClip = 2;
// A quick clip (Q): this long before the moment, and after it.
const defaultQuickClip = { before: 8, after: 4 };
// How long a clip just made stays lit on the timeline.
const MADE_FLASH = 1200;

// A function that keeps one identity but always runs the latest render's version (as the playlist's).
function useStableCallback(fn) {
  const ref = useRef(fn);
  useLayoutEffect(() => {
    ref.current = fn;
  });
  return useCallback((...args) => ref.current(...args), []);
}

// Keys typed into a field, or meant for a focused control, aren't shortcuts.
function isTyping(target) {
  // A dropdown's open trigger too, so Esc closes the dropdown rather than letting go of the clip.
  // A radio or checkbox isn't typed into (a Segmented's option keeps focus after it's clicked).
  return Boolean(
    target.closest?.(
      'input:not([type="radio"]):not([type="checkbox"]), textarea, select, [contenteditable="true"], .ant-dropdown, .ant-select-dropdown, .ant-dropdown-open',
    ),
  );
}

/**
 * @typedef {import('../Timeline/Timeline').PlayerClip} PlayerClip
 * @typedef {import('../Timeline/Timeline').PlayerAnnotation} PlayerAnnotation
 */

/**
 * @param {object} props
 * @param {number} props.currentTime In seconds. usePlayer() gives this and everything down to onFullscreenChange.
 * @param {number} props.duration
 * @param {boolean} props.playing
 * @param {boolean} [props.muted]
 * @param {number} [props.rate]
 * @param {boolean} [props.fullscreen]
 * @param {(time: number) => void} props.onSeek
 * @param {() => void} props.onPlayPause
 * @param {() => void} [props.onPause]
 * @param {(frames: number) => void} [props.onStep]
 * @param {(muted: boolean) => void} [props.onMutedChange]
 * @param {(rate: number) => void} [props.onRateChange]
 * @param {() => void} [props.onFullscreenChange]
 * @param {'match' | 'clip'} [props.mode] Full match: the whole match, where clips are made (no
 *   annotations). Clip: one clip (`clip`), where it's annotated; times count from its start and
 *   playback stops at its end.
 * @param {PlayerClip} [props.clip] The clip open in clip mode.
 * @param {PlayerClip[]} [props.clips] Saved clips, on the full match's timeline.
 * @param {import('../Timeline/Timeline').TimelineMark[]} [props.marks] Moments, on the full match's timeline as thin ticks (a
 *   coded event, say): lighter than clips, for when what matters is where they are, not how long.
 * @param {(clip: { start: number, end: number, title: string }) => void} [props.onClipCreate] Shows the Clip button (full match).
 * @param {(clip: PlayerClip) => void} [props.onClipOpen] A clip on the timeline was double-clicked, e.g. to open it in clip mode.
 * @param {(clip: PlayerClip) => void} [props.onClipChange] A saved clip's start or end moved: its trim handles (once it's
 *   picked in the full match; always, for the clip open in clip mode) drag and arrow a frame at a time. The clip comes with
 *   its new times, for the app to keep.
 * @param {string | null} [props.selectedClipId]
 * @param {string | null} [props.defaultSelectedClipId]
 * @param {(id: string | null) => void} [props.onSelectedClipChange]
 * @param {PlayerAnnotation[]} [props.annotations]
 * @param {(annotation: PlayerAnnotation) => void} [props.onAnnotationClick]
 * @param {(annotation: PlayerAnnotation) => void} [props.onAnnotationDelete] Lets your own annotations (`editable`) be deleted
 *   in clip mode: pick one on the timeline (the video stops on its frame) and press Delete or Backspace, or right-click its
 *   marker (or its initials beside the playhead).
 * @param {(annotation: import('./Annotator').AnnotationPost & { time: number }) => void} [props.onAnnotationCreate] Shows the
 *   Annotation button (clip mode), which pauses and opens annotation mode; Post hands over the
 *   annotation (its time, note or voice note, drawing and hold) for the app to keep. A posted
 *   drawing shows over the video whenever it's paused on that frame.
 * @param {(annotation: PlayerAnnotation & import('./Annotator').AnnotationPost) => void} [props.onAnnotationChange] Lets your own
 *   annotations (`editable`) be changed: click its drawing on the video, or press Annotation (C) on its frame, and its card opens
 *   with its note, drawing and hold; Save hands it back, as it was with what's new on top, for the app to keep.
 * @param {{ name: string, avatar?: string }} [props.user] Who's annotating, for the card.
 * @param {import('react').RefObject<HTMLVideoElement>} [props.videoRef] The video (usePlayer() gives it): annotations are drawn
 *   over it, in the element it fills, which needs to be positioned (position: relative).
 * @param {{ key: string, label: string }[]} [props.streams] Camera angles; more than one shows the picker.
 * @param {string} [props.stream]
 * @param {(key: string) => void} [props.onStreamChange]
 * @param {import('antd').MenuProps} [props.settingsMenu] Shows the Settings button.
 * @param {number[]} [props.rates]
 * @param {number} [props.span] Seconds across the full match's timeline to start with, 60 by default; zooming changes it.
 * @param {number} [props.frameRate] For stepping a new clip's ends a frame at a time. 25 by default.
 * @param {{ before: number, after: number }} [props.quickClip] Q's clip: seconds before the moment and after it. 8 and 4 by default.
 * @param {boolean} [props.shortcuts] Keyboard shortcuts on the page: Space, ←/→ (Shift: 10s), ↑/↓ (previous and next clip), , and .,
 *   I and O (a clip's start and end), Q (a quick clip), C, M, F, - and = (zoom), Enter and Esc. On by default; turn off with more
 *   than one player on a page.
 * @param {{ start: number, end: number, edge?: 'start' | 'end' | 'move' | null }} [props.defaultDraft] Start partway through making a clip (for examples).
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 */
export function PlayerControls({
  currentTime,
  duration,
  playing,
  muted = false,
  rate = 1,
  fullscreen = false,
  onSeek,
  onPlayPause,
  onPause,
  onStep,
  onMutedChange,
  onRateChange,
  onFullscreenChange,
  mode = 'match',
  clip,
  clips = [],
  marks = [],
  onClipCreate,
  onClipOpen,
  onClipChange,
  selectedClipId,
  defaultSelectedClipId = null,
  onSelectedClipChange,
  annotations = [],
  onAnnotationClick,
  onAnnotationDelete,
  onAnnotationCreate,
  onAnnotationChange,
  user = { name: 'You' },
  videoRef,
  streams,
  stream,
  onStreamChange,
  settingsMenu,
  rates = defaultRates,
  span = 60,
  frameRate = 25,
  quickClip = defaultQuickClip,
  shortcuts = true,
  defaultDraft = null,
  className,
  style,
}) {
  const { token, tokens } = usePlayerTokens();
  const rootRef = useRef(null);
  const [barWidth, setBarWidth] = useState(0);
  const compact = barWidth > 0 && barWidth < compactBelow;
  const showZoom = !(barWidth > 0 && barWidth < noZoomBelow);
  const showSecondSteps = !(barWidth > 0 && barWidth < noSecondStepsBelow);
  useLayoutEffect(() => {
    const el = rootRef.current;
    const measure = () => setBarWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [ownSelected, setOwnSelected] = useState(defaultSelectedClipId);
  const selected = selectedClipId === undefined ? ownSelected : selectedClipId;
  const select = (id) => {
    if (selectedClipId === undefined) setOwnSelected(id);
    onSelectedClipChange?.(id);
  };

  // The clip being made: its In and Out, and which end frame steps move.
  const [draft, setDraft] = useState(defaultDraft && { edge: null, ...defaultDraft });
  const [title, setTitle] = useState('');
  // A clip's start marked with I as it plays, waiting for its end (O).
  const [markedIn, setMarkedIn] = useState(null);
  const frame = 1 / frameRate;
  // Times land on whole frames: the playhead, and a new clip's ends.
  const snap = (time) => Math.round(time * frameRate) / frameRate;

  // Zoom (full match): seconds across the timeline, the span prop's to start with.
  const [zoom, setZoom] = useState(span);
  const [prevSpan, setPrevSpan] = useState(span);
  if (span !== prevSpan) {
    setPrevSpan(span);
    setZoom(span);
  }
  const whole = Math.max(duration, 1);
  const matchSpan = Math.min(zoom, whole);

  // Clip mode: the timeline is the clip, its times count from the clip's start, and playback stays
  // inside it. Full match: clips are made here, and nothing is annotated.
  const inClip = mode === 'clip' && Boolean(clip);
  const canClip = !inClip && Boolean(onClipCreate);
  const canAnnotate = inClip && Boolean(onAnnotationCreate);
  const origin = inClip ? clip.start : 0;

  // The full match's window. Playing, the playhead runs to the middle and the timeline then slides
  // under it, continuously, until the match's end comes into view. Paused, it holds still, and
  // centres on the playhead if a seek takes it out of view. Scrolled by hand (dragging at an end, or
  // a sideways swipe) it stays where it's put; and while a drag is on, only that scrolls it, so the
  // timeline never slides out from under the pointer.
  // Where a window starts to centre a time, kept to the match.
  const placeWindow = (time, width) => Math.max(0, Math.min(time - width / 2, whole - width));
  const [windowStart, setWindowStart] = useState(() => Math.max(0, currentTime - span / 2));
  const [dragging, setDragging] = useState(false);
  const [lastTime, setLastTime] = useState(currentTime);
  const seeked = currentTime !== lastTime;
  if (seeked) setLastTime(currentTime);
  const lastStart = Math.max(0, whole - matchSpan);
  if (!inClip) {
    let next = Math.min(windowStart, lastStart);
    if (!dragging && seeked && (currentTime < next || currentTime > next + matchSpan)) next = placeWindow(currentTime, matchSpan);
    else if (!dragging && playing) next = Math.max(next, placeWindow(currentTime, matchSpan));
    if (next !== windowStart) setWindowStart(next);
  }
  const pan = (seconds) => setWindowStart((from) => Math.max(0, Math.min(lastStart, from + seconds)));
  // In a clip, the timeline is the clip with a little of the match either side (12% of its length,
  // at least a second), so its ends have handles to grab and room to go. While an end's dragged, the
  // view holds still (a view fitted to the clip would slide under the pointer as the clip changed),
  // and fits the clip's new length once it's let go.
  const clipPad = inClip ? Math.max(1, (clip.end - clip.start) * 0.12) : 0;
  const fittedStart = inClip ? Math.max(0, clip.start - clipPad) : 0;
  const fittedSpan = inClip ? Math.min(duration || Infinity, clip.end + clipPad) - fittedStart : 0;
  const [clipView, setClipView] = useState(null);
  // Its ticks hold still with it: they count from the clip's start, which moves as that end's dragged.
  if (inClip && !dragging && (clipView?.start !== fittedStart || clipView?.span !== fittedSpan || clipView?.origin !== clip.start))
    setClipView({ start: fittedStart, span: fittedSpan, origin: clip.start });
  const shownClipView = inClip && clipView ? clipView : { start: fittedStart, span: fittedSpan, origin: inClip ? clip.start : 0 };
  const viewStart = inClip ? shownClipView.start : windowStart;
  const viewSpan = inClip ? Math.max(shownClipView.span, frame) : matchSpan;

  // In (1) or out (-1) a level, the playhead staying in the middle.
  const zoomIndex = zooms.findIndex((z) => z >= matchSpan);
  const canZoomIn = !inClip && zoomIndex > 0;
  const canZoomOut = !inClip && matchSpan < whole;
  const zoomBy = (direction) => {
    if (direction > 0 ? !canZoomIn : !canZoomOut) return;
    const next = zooms[Math.min(zooms.length - 1, Math.max(0, zoomIndex - direction))];
    setZoom(next);
    setWindowStart(placeWindow(currentTime, Math.min(next, whole)));
  };

  // Annotation mode, and where it draws: the element the video fills, and the video's shape.
  const [annotating, setAnnotating] = useState(false);
  const [stage, setStage] = useState(null);
  const [aspect, setAspect] = useState(16 / 9);
  useEffect(() => {
    const video = videoRef?.current;
    if (!video) return undefined;
    setStage(video.parentElement);
    const measure = () => {
      if (video.videoWidth && video.videoHeight) setAspect(video.videoWidth / video.videoHeight);
    };
    measure();
    video.addEventListener('loadedmetadata', measure);
    return () => video.removeEventListener('loadedmetadata', measure);
  }, [videoRef]);

  // Switching mode lets go of a clip being made or picked, and of an annotation. Back in the full match,
  // the window comes to the playhead (left in the clip), if it's out of view: the window only follows
  // seeks and playback, and the switch is neither.
  const [prevInClip, setPrevInClip] = useState(inClip);
  if (inClip !== prevInClip) {
    setPrevInClip(inClip);
    if (!inClip && (currentTime < windowStart || currentTime > windowStart + matchSpan)) setWindowStart(placeWindow(currentTime, matchSpan));
    setDraft(null);
    setMarkedIn(null);
    setAnnotating(false);
    if (selectedClipId === undefined) setOwnSelected(null);
  }

  // The playhead keeps inside a clip: the one open in clip mode, or the new one being set. Every move
  // of it goes through here.
  const bounds = inClip ? clip : draft;
  const within = (time) => (bounds ? Math.min(bounds.end, Math.max(bounds.start, time)) : time);
  const seek = (time) => onSeek(within(snap(time)));
  // Play from a clip's end starts it over; playing, it stops at its end (a new clip previews this way).
  const playPause = () => {
    // Held on an annotation, Pause (as it shows) stops there.
    if (held) return setHeld(null);
    if (bounds && !playing && currentTime >= bounds.end - 0.05) onSeek(bounds.start);
    onPlayPause();
  };
  const boundsEnd = bounds?.end;
  useEffect(() => {
    if (boundsEnd !== undefined && playing && currentTime >= boundsEnd) {
      onPause?.();
      onSeek(boundsEnd);
    }
  }, [boundsEnd, playing, currentTime, onPause, onSeek]);
  const enterClip = useStableCallback(() => {
    if (currentTime < clip.start || currentTime > clip.end) onSeek(clip.start);
  });
  useEffect(() => {
    if (inClip) enterClip();
  }, [inClip, clip?.start, clip?.end, enterClip]);

  // Clipping as it plays, a whole match's worth without stopping: I marks where a clip starts and
  // O where it ends, and the clip's made then, named "Clip N" (to rename later), while the match
  // plays on. Between them the clip grows behind the playhead on the timeline, and the Clip button
  // becomes Out. I again moves the start to now; Esc lets it go. Q makes one around the moment in
  // one key: quickClip.before seconds before it to quickClip.after after. (The start marked,
  // markedIn, is declared with the draft above.)
  // The clip just made, lit for a moment where it landed.
  const [made, setMade] = useState(null);
  useEffect(() => {
    if (!made) return undefined;
    const timer = setTimeout(() => setMade(null), MADE_FLASH);
    return () => clearTimeout(timer);
  }, [made]);
  const create = (start, end) => {
    const from = snap(Math.max(0, Math.min(start, end)));
    const to = snap(Math.min(duration || Infinity, Math.max(start, end, from + minClip)));
    onClipCreate?.({ start: from, end: to, title: `Clip ${clips.length + 1}` });
    setMade({ start: from, end: to, key: performance.now() });
  };
  const markIn = () => {
    if (!canClip || draft) return;
    select(null);
    setMarkedIn(snap(currentTime));
  };
  const markOut = () => {
    if (markedIn === null) return;
    create(markedIn, currentTime);
    setMarkedIn(null);
  };
  const quickClipNow = () => {
    if (!canClip || draft) return;
    setMarkedIn(null);
    create(currentTime - quickClip.before, currentTime + quickClip.after);
  };

  // Clip (or I) pauses and lays a new clip from the playhead, 2 seconds long, with a handle at each
  // end and the Save clip card to name it. Its ends move only by their handles (dragged, or arrowed a
  // frame at a time); its body drags to move it whole. The playhead moves freely inside it (scrubbing,
  // seeking, frame steps, playing) but not out of it, and is pushed along by an end that passes it.
  // Enter saves; Esc lets go of it.
  const markClip = () => {
    if (!canClip) return;
    // While one's being set, I and O bring its ends to the playhead.
    if (draft) return moveEdge('start', currentTime);
    // Playing (or with a start already marked), I marks a start and play goes on.
    if (playing || markedIn !== null) return markIn();
    select(null);
    onPause?.();
    const limit = duration || Infinity;
    const start = snap(Math.max(0, Math.min(currentTime, limit - defaultClip)));
    setDraft({ start, end: Math.min(limit, start + defaultClip), edge: null });
  };
  // Move an end of the new clip, kept at least minClip apart; the playhead, if it's left outside,
  // comes in to the end that passed it.
  const moveEdge = (edge, time) => {
    if (!draft) return;
    const limit = duration || Infinity;
    const to = snap(time);
    const next = edge === 'start' ? Math.max(0, Math.min(to, draft.end - minClip)) : Math.min(limit, Math.max(to, draft.start + minClip));
    const box = { ...draft, [edge]: next };
    setDraft({ ...box, edge });
    if (currentTime < box.start || currentTime > box.end) onSeek(Math.min(box.end, Math.max(box.start, currentTime)));
  };
  // Move an end of a saved clip (picked, in the full match): on whole frames, at least minClip long,
  // inside the match. The app gets it back with its new times.
  const moveClipEdge = (id, edge, time) => {
    const saved = clips.find((c) => c.id === id) ?? (clip?.id === id ? clip : undefined);
    if (!saved || !onClipChange) return;
    const to = snap(time);
    const next = edge === 'start' ? Math.max(0, Math.min(to, saved.end - minClip)) : Math.min(duration || Infinity, Math.max(to, saved.start + minClip));
    if (next !== saved[edge]) onClipChange({ ...saved, [edge]: next });
  };
  // Move the whole new clip, keeping its length, inside the match; the playhead goes with it.
  const moveDraft = (start) => {
    if (!draft) return;
    const length = draft.end - draft.start;
    const next = Math.max(0, Math.min(snap(start), (duration || Infinity) - length));
    const offset = Math.min(length, Math.max(0, currentTime - draft.start));
    setDraft({ ...draft, start: next, end: next + length, edge: 'move' });
    onSeek(next + offset);
  };
  // ↑ and ↓: the previous and next clip. Full match: the playhead goes to its start and it's picked
  // (↑ inside a clip goes to that clip's own start first, as an editor's previous edit does). In a
  // clip: the clip before or after it opens.
  const byStart = [...clips].sort((a, b) => a.start - b.start || a.end - b.end);
  const jumpClip = (direction) => {
    if (inClip) {
      const next = byStart[byStart.findIndex((c) => c.id === clip.id) + direction];
      if (next && onClipOpen) onClipOpen(next);
      return;
    }
    const next = direction > 0 ? byStart.find((c) => c.start > currentTime + frame / 2) : [...byStart].reverse().find((c) => c.start < currentTime - frame / 2);
    if (!next) return;
    select(next.id);
    onSeek(next.start);
  };

  // A frame back or on: the playhead, kept inside a new clip while one's being set.
  const stepFrame = (direction) => {
    if (!draft) return onStep?.(direction);
    onPause?.();
    seek(currentTime + direction * frame);
  };
  const closeDraft = () => {
    setDraft(null);
    setTitle('');
    // Next frame: focused now, the Enter that saved would go on to press Clip and start another.
    requestAnimationFrame(() => rootRef.current?.querySelector('.player-clip-button')?.focus());
  };
  const placeholder = `Clip ${clips.length + 1}`;
  const saveDraft = () => {
    onClipCreate?.({ start: draft.start, end: draft.end, title: title.trim() || placeholder });
    closeDraft();
  };

  // The annotation the video's paused on (just clicked, or stepped onto): its marker joins the
  // playhead's time on the timeline. By frame, as the playhead lands on whole frames: an annotation
  // between two is on the one it rounds to.
  const frameOf = (time) => Math.round(time * frameRate);
  const onFrame = (time) => frameOf(time) === frameOf(currentTime);
  const onAnnotation = inClip && !playing ? annotations.find((a) => onFrame(a.time)) : undefined;

  // Holds: playing onto an annotation's frame stops there for its hold (`{ type: 'hold', seconds }`),
  // its drawing up and its initials on the playhead, then plays on. Play shows Pause meanwhile, as it's
  // still playing; pressing it (or Space) ends the hold and stays on the frame. Playing, seeking or
  // annotating ends it too. Playback that starts on the frame plays straight off it, and a jump (a
  // seek while playing) skips the holds it passes.
  const [held, setHeld] = useState(null);
  const [prevPlaying, setPrevPlaying] = useState(playing);
  if (playing !== prevPlaying) {
    setPrevPlaying(playing);
    if (playing && held) setHeld(null);
  }
  if (held && (!inClip || annotating || !onFrame(held.time))) setHeld(null);
  const playedFrom = useRef(currentTime);
  useEffect(() => {
    const from = playedFrom.current;
    playedFrom.current = currentTime;
    if (!inClip || !playing || currentTime < from || currentTime - from > 1) return;
    const reached = annotations.find((a) => a.hold?.type === 'hold' && frameOf(from) < frameOf(a.time) && frameOf(a.time) <= frameOf(currentTime));
    if (!reached) return;
    onPause?.();
    onSeek(reached.time);
    setHeld(reached);
    // frameOf only reads frameRate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTime, playing, inClip, annotations, frameRate, onPause, onSeek]);
  const playOn = useStableCallback(() => {
    // Held on a clip's last frame, it's done.
    if (!playing && !(bounds && currentTime >= bounds.end - 0.05)) onPlayPause();
  });
  useEffect(() => {
    if (!held) return undefined;
    const timer = setTimeout(() => {
      setHeld(null);
      playOn();
    }, held.hold.seconds * 1000);
    return () => clearTimeout(timer);
  }, [held, playOn]);
  const looksPlaying = playing || Boolean(held);

  // Annotation (C) pauses and opens annotation mode on the frame; pressed again, it closes it. On a
  // frame with one of yours, it opens that one to change (if the app keeps changes); on someone
  // else's, theirs stays on the frame under the new one.
  const [editingId, setEditingId] = useState(null);
  const editing = annotating && editingId ? (annotations.find((a) => a.id === editingId) ?? null) : null;
  const canEdit = (annotation) => canAnnotate && Boolean(onAnnotationChange && annotation?.editable);
  const annotate = () => {
    if (!canAnnotate) return;
    if (annotating) return setAnnotating(false);
    const here = annotations.find((a) => onFrame(a.time));
    onPause?.();
    setHeld(null);
    setEditingId(canEdit(here) ? here.id : null);
    setEditShapeId(null);
    setAnnotating(true);
  };
  // One of yours, clicked on the video: its card opens on its frame, to change it, with the shape that
  // was clicked selected (to move, resize, recolour or delete).
  const [editShapeId, setEditShapeId] = useState(null);
  const editAnnotation = (annotation, shapeId = null) => {
    if (!canEdit(annotation)) return;
    onPause?.();
    setHeld(null);
    if (!onFrame(annotation.time)) onSeek(annotation.time);
    setEditingId(annotation.id);
    setEditShapeId(shapeId);
    setAnnotating(true);
  };
  const closeAnnotation = useCallback(() => {
    setAnnotating(false);
    setEditingId(null);
    // Back to where it was opened from, so C opens the next one.
    requestAnimationFrame(() => rootRef.current?.querySelector('.player-annotate-button')?.focus());
  }, []);
  // Annotating holds the frame: Play is off until it's posted or discarded, and anything else that
  // starts the video (the app, the video's own controls) is stopped. Seeking still picks the frame.
  useEffect(() => {
    if (annotating && playing) onPause?.();
  }, [annotating, playing, onPause]);
  // Pinned to the frame on screen when it's posted; a changed one keeps its own.
  const postAnnotation = (annotation) => {
    if (editing) onAnnotationChange({ ...editing, ...annotation });
    else onAnnotationCreate({ ...annotation, time: currentTime });
    closeAnnotation();
  };
  // A posted drawing, over the video while it's paused (or held) on its frame. While annotating, the
  // one being changed is in the session instead; anyone else's stays, under the new one.
  const frameDrawing = inClip && !playing ? annotations.find((a) => a.shapes?.length && onFrame(a.time)) : undefined;
  const shownDrawing = editing && frameDrawing?.id === editing.id ? undefined : frameDrawing;

  const onKeyDown = useStableCallback((e) => {
    // While annotating, keys are the annotation's (its tools, colours, undo and Esc).
    if (annotating || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
    const onControl = Boolean(e.target.closest?.('button, a, [role="menuitem"]'));
    const run = (fn) => {
      e.preventDefault();
      fn();
    };
    switch (e.key) {
      case ' ':
      case 'k':
        // Space on a focused button presses that button instead.
        if (!(e.key === ' ' && onControl)) run(playPause);
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        run(() => seek(currentTime + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 10 : 1)));
        break;
      case ',':
      case '.':
        if (onStep || draft) run(() => stepFrame(e.key === ',' ? -1 : 1));
        break;
      case '-':
      case '_':
        if (canZoomOut) run(() => zoomBy(-1));
        break;
      case '=':
      case '+':
        if (canZoomIn) run(() => zoomBy(1));
        break;
      case 'Enter':
        if (draft && !onControl) run(saveDraft);
        break;
      case 'i':
      case 'I':
        run(markClip);
        break;
      case 'o':
      case 'O':
        if (draft) run(() => moveEdge('end', currentTime));
        else if (markedIn !== null) run(markOut);
        break;
      case 'q':
      case 'Q':
        if (canClip && !draft) run(quickClipNow);
        break;
      case 'ArrowUp':
      case 'ArrowDown':
        if (!draft && (inClip ? onClipOpen : clips.length)) run(() => jumpClip(e.key === 'ArrowUp' ? -1 : 1));
        break;
      case 'c':
      case 'C':
        run(annotate);
        break;
      case 'm':
        if (onMutedChange) run(() => onMutedChange(!muted));
        break;
      case 'f':
        if (onFullscreenChange) run(onFullscreenChange);
        break;
      // Paused on one of your annotations (its initials beside the playhead): Delete or Backspace removes it.
      case 'Delete':
      case 'Backspace':
        if (onAnnotation?.editable && onAnnotationDelete) run(() => onAnnotationDelete(onAnnotation));
        break;
      case 'Escape':
        if (markedIn !== null) run(() => setMarkedIn(null));
        else if (draft) run(closeDraft);
        else if (selected) run(() => select(null));
        break;
      default:
    }
  });
  useEffect(() => {
    if (!shortcuts) return undefined;
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcuts, onKeyDown]);
  // How the last change came about: from the keys, the timeline's morphs (the playhead taking an
  // annotation's bubble) just happen, as they're done over and over; by pointer, they animate.
  useEffect(() => {
    const root = document.documentElement;
    const onKeys = () => {
      root.dataset.playerInput = 'keys';
    };
    const onPointer = () => {
      delete root.dataset.playerInput;
    };
    window.addEventListener('keydown', onKeys, true);
    window.addEventListener('pointerdown', onPointer, true);
    return () => {
      window.removeEventListener('keydown', onKeys, true);
      window.removeEventListener('pointerdown', onPointer, true);
      delete root.dataset.playerInput;
    };
  }, []);

  const timelineDraft = draft && { ...draft, label: `New clip · ${formatTime(draft.end - draft.start)}` };
  // A clip being marked as it plays: from its start to the playhead (or back to it, if seeked back).
  const marking = markedIn !== null && { start: Math.min(markedIn, currentTime), end: Math.max(markedIn, currentTime) };

  const tip = (title, keysLabel) => (keysLabel ? <KeyboardShortcut keys={keysLabel}>{title}</KeyboardShortcut> : title);
  // A tool: its name and key on the button, or, compact, an icon with them in its tooltip.
  const tool = ({ name, keys, icon, onClick, ...rest }) =>
    compact ? (
      <Tooltip title={tip(name, keys)}>
        <Button icon={icon} aria-label={name} aria-keyshortcuts={keys} onClick={onClick} {...rest} />
      </Tooltip>
    ) : (
      <Button icon={icon} aria-keyshortcuts={keys} onClick={onClick} {...rest}>
        <KeyboardShortcut keys={keys}>{name}</KeyboardShortcut>
      </Button>
    );

  return (
    <section
      ref={rootRef}
      className={['player-controls', className].filter(Boolean).join(' ')}
      aria-label="Player controls"
      style={{
        ...annotationVars(token, tokens),
        ...playerVars(token, tokens),
        fontFamily: token.fontFamily,
        fontWeight: token.fontWeightNormal,
        letterSpacing: typography.style.letterSpacing,
        ...style,
      }}
    >
      <div className="player-row">
        <div className="player-row-start">
          {(canAnnotate || canClip) && (
            <div className="player-tools">
              {canAnnotate &&
                tool({
                  name: 'Annotation',
                  keys: 'C',
                  icon: <FormatPainterOutlined />,
                  onClick: annotate,
                  className: 'player-annotate-button',
                  'aria-pressed': annotating,
                })}
              {/* Marking as it plays, Clip becomes Out: what ends the clip, on O. */}
              {canClip &&
                tool({
                  name: markedIn !== null ? 'Out' : 'Clip',
                  keys: markedIn !== null ? 'O' : 'I',
                  icon: <ScissorOutlined />,
                  onClick: markedIn !== null ? markOut : () => !draft && markClip(),
                  className: 'player-clip-button',
                  'aria-pressed': Boolean(draft) || markedIn !== null,
                })}
            </div>
          )}
          {(canAnnotate || canClip) && <span className="player-divider" aria-hidden />}
          {/* In a clip, its own time: from its start, out of its length. */}
          <span className="player-time">
            <span className="player-time-current">{formatTime(Math.max(0, currentTime - origin))}</span>
            <span className="player-time-total">/ {formatTime(inClip ? clip.end - clip.start : duration)}</span>
          </span>
        </div>

        <Transport
          playing={looksPlaying}
          onPlayPause={playPause}
          onSkip={(seconds) => seek(currentTime + seconds)}
          onStep={onStep ? stepFrame : undefined}
          secondSteps={showSecondSteps}
          disabled={annotating}
          disabledReason="Post or discard the annotation to play"
        />

        <div className="player-row-end">
          {!inClip && showZoom && (
            <>
              <Tooltip title={tip('Zoom out', '-')}>
                <Button type="text" icon={<ZoomOutOutlined />} aria-label="Zoom out" aria-keyshortcuts="-" disabled={!canZoomOut} onClick={() => zoomBy(-1)} />
              </Tooltip>
              <Tooltip title={tip('Zoom in', '=')}>
                <Button type="text" icon={<ZoomInOutlined />} aria-label="Zoom in" aria-keyshortcuts="=" disabled={!canZoomIn} onClick={() => zoomBy(1)} />
              </Tooltip>
              <span className="player-divider player-divider-options" aria-hidden />
            </>
          )}
          {onMutedChange && (
            <Tooltip title={tip(muted ? 'Unmute' : 'Mute', 'M')}>
              <Button
                type="text"
                icon={muted ? <MutedOutlined /> : <SoundOutlined />}
                aria-label="Mute"
                aria-pressed={muted}
                aria-keyshortcuts="M"
                onClick={() => onMutedChange(!muted)}
              />
            </Tooltip>
          )}
          {onRateChange && (
            <Dropdown
              label="Playback speed"
              menu={{
                items: rates.map((r) => ({ key: String(r), label: `${r}×` })),
                selectable: true,
                selectedKeys: [String(rate)],
                onClick: ({ key }) => onRateChange(Number(key)),
              }}
            >
              <Tooltip title="Playback speed">
                <Button type="text" aria-label={`Playback speed, ${rate}×`} className="player-rate">
                  {rate}×
                </Button>
              </Tooltip>
            </Dropdown>
          )}
          {settingsMenu && (
            <Dropdown label="Settings" menu={{ expandIcon: submenuArrow, ...settingsMenu }}>
              <Tooltip title="Settings">
                <Button type="text" icon={<SettingOutlined />} aria-label="Settings" />
              </Tooltip>
            </Dropdown>
          )}
          {streams?.length > 1 && (
            <Dropdown
              label="Stream"
              menu={{
                items: streams.map((s) => ({ key: s.key, label: s.label })),
                selectable: true,
                selectedKeys: stream ? [stream] : [],
                onClick: ({ key }) => onStreamChange?.(key),
              }}
            >
              <Button aria-label={`Stream, ${streams.find((s) => s.key === stream)?.label ?? streams[0].label}`} className="player-stream">
                {streams.find((s) => s.key === stream)?.label ?? streams[0].label}
                <Chevron />
              </Button>
            </Dropdown>
          )}
          {onFullscreenChange && (
            <Tooltip title={tip(fullscreen ? 'Exit full screen' : 'Full screen', 'F')}>
              <Button
                type="text"
                icon={fullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                aria-label={fullscreen ? 'Exit full screen' : 'Full screen'}
                aria-keyshortcuts="F"
                onClick={onFullscreenChange}
              />
            </Tooltip>
          )}
        </div>
      </div>

      <Timeline
        currentTime={currentTime}
        duration={duration}
        start={viewStart}
        span={viewSpan}
        origin={inClip ? shownClipView.origin : origin}
        // Full match: Figma's 10-second ticks, until zoomed in past a minute; then down to frames.
        minTick={inClip || matchSpan < 60 ? frame : 10}
        startRange={[0, lastStart]}
        // In a clip, the track is the clip itself; the full match shows its clips, and annotations
        // belong to clips.
        clips={inClip ? [clip] : clips}
        annotations={inClip ? annotations : []}
        marks={inClip ? [] : marks}
        selectedAnnotationId={onAnnotation?.id}
        draft={timelineDraft}
        marking={marking ? { ...marking, label: `Marking · ${formatTime(marking.end - marking.start)}` } : null}
        made={made}
        onDraftEdge={canClip ? moveEdge : undefined}
        onDraftMove={canClip ? moveDraft : undefined}
        frame={frame}
        onZoom={inClip ? undefined : zoomBy}
        // In a clip, it's the one picked, with its ends live (to change its length) when the app keeps changes.
        selectedClipId={inClip ? clip.id : selected}
        onClipEdge={onClipChange ? moveClipEdge : undefined}
        editLength={inClip}
        onSeek={seek}
        onClipSelect={
          inClip
            ? undefined
            : (picked) => {
                if (picked.id === selected) return select(null);
                select(picked.id);
                onSeek(picked.start);
              }
        }
        onClipOpen={inClip ? undefined : onClipOpen}
        // Picking one stops on its frame, so its drawing shows and Delete has it.
        onAnnotationClick={(annotation) => {
          if (playing) onPause?.();
          onAnnotationClick?.(annotation);
        }}
        onAnnotationDelete={inClip ? onAnnotationDelete : undefined}
        onDragChange={setDragging}
        onPan={inClip ? undefined : pan}
        // Clicking the empty track lets go of a picked clip (as do clicking it again, and Esc).
        onTrackPress={inClip ? undefined : () => selected && select(null)}
        // The whole match under the track while zoomed in (it has no use in a clip, shown whole).
        overview={!inClip}
        tokens={tokens}
      />

      {draft && (
        <CentredAnchor className="player-save-card-anchor">
          <SaveClipCard title={title} onTitleChange={setTitle} placeholder={placeholder} onDiscard={closeDraft} onSave={saveDraft} />
        </CentredAnchor>
      )}

      {/* Before the session, so a drawing left on the frame sits under the one being made. */}
      {shownDrawing &&
        stage &&
        createPortal(
          <AnnotationView
            shapes={shownDrawing.shapes}
            aspect={aspect}
            onOpen={!annotating && canEdit(shownDrawing) ? (shapeId) => editAnnotation(shownDrawing, shapeId) : undefined}
          />,
          stage,
        )}
      {annotating && (
        <AnnotationSession
          // A fresh session for each annotation, new or changed.
          key={editing?.id ?? 'new'}
          stage={stage}
          aspect={aspect}
          user={user}
          time={formatTime(Math.max(0, (editing?.time ?? currentTime) - origin))}
          onPost={postAnnotation}
          onDiscard={closeAnnotation}
          editing={Boolean(editing)}
          defaultShapes={editing?.shapes}
          defaultText={editing ? (editing.note ?? editing.text) : undefined}
          defaultVoice={editing?.voice}
          defaultHold={editing?.hold}
          defaultSelectedId={editing ? editShapeId : null}
          shortcuts={shortcuts}
        />
      )}
    </section>
  );
}
