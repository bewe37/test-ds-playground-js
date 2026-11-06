'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  CaretRightFilled,
  CommentOutlined,
  DownOutlined,
  FormatPainterOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  MutedOutlined,
  PauseOutlined,
  ScissorOutlined,
  SettingOutlined,
  SoundOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from '@ant-design/icons';
import { Button, Dropdown, Tooltip, theme as antdTheme } from 'antd';
import { typography } from '../../theme';
import { formatTime } from '../PlaylistPanel/labels';
import { ShortcutLabel } from '../ShortcutLabel';
import { useComponentTokens } from '../useComponentTokens';
import { SaveClipCard } from './SaveClipCard';
import { Timeline } from './Timeline';
import './Player.css';

// Prism "Player / Controls" (Figma 26245:83042): the bar under the video. Two fixed rows in every
// state, so nothing above it ever moves: the controls (48px: annotate and clip, then the time;
// the transport, centred; the player's options) and the zoomed timeline (68px). Clipping marks In
// and Out with the Clip button or I; the Save clip card then floats above the bar to name it.

// Prism's Components/Player tokens, each an alias of a global one (Figma's values in both modes).
// Exported values, once they're there, win.
function preparePlayerTokens(token) {
  return {
    barBg: token.colorBgLayout,
    barBorderColor: token.colorSplit,
    rulerTickColor: token.colorTextTertiary,
    rulerLabelColor: token.colorTextSecondary,
    trackBg: token.colorFillQuaternary,
    clipBg: token.colorFillTertiary,
    clipColor: token.colorTextSecondary,
    clipBorderRadius: token.borderRadius,
    clipActiveBg: token.colorFillSecondary,
    clipActiveColor: token.colorText,
    clipSelectedBg: token.colorFillSecondary,
    clipSelectedColor: token.colorText,
    clipSelectedBorderColor: token.colorText,
    clipHandleColor: token.colorText,
    clipDraftBg: token.colorSuccessBg,
    clipDraftBorderColor: token.colorSuccess,
    clipDraftColor: token.colorText,
    clipDraftHandleColor: token.colorSuccess,
    playheadColor: token.colorBgSolid,
    playheadTimeColor: token.colorBgLayout,
    playheadTimeBorderRadius: token.borderRadiusSM,
    markerBg: token.blue6,
    markerColor: token.colorText,
    markerBorderColor: token.colorBgLayout,
    markerHoverBorderColor: token.colorText,
    markerBadgeBg: token.colorText,
    markerBadgeBorderColor: token.colorBgLayout,
    cardBg: token.colorBgElevated,
    cardBorderColor: token.colorBorder,
    // Prism's borderRadiusXL, which antd has no token for.
    cardBorderRadius: 12,
  };
}

const defaultRates = [0.5, 1, 1.5, 2];

// Narrower than this, Annotation, Comment and Clip drop their labels (names and keys move to their
// tooltips), so the time keeps clear of the transport.
const compactBelow = 1240;

// The full match's zoom levels: seconds across the timeline, from frames apart out to the whole match.
const zooms = [2, 5, 10, 30, 60, 120, 300, 600, 1800, Infinity];
// The shortest a new clip can be, and how long one starts out.
const minClip = 0.5;
const defaultClip = 2;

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
  return Boolean(target.closest?.('input, textarea, select, [contenteditable="true"], .ant-dropdown, .ant-select-dropdown'));
}

/**
 * @typedef {import('./Timeline').PlayerClip} PlayerClip
 * @typedef {import('./Timeline').PlayerAnnotation} PlayerAnnotation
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
 * @param {(clip: { start: number, end: number, title: string }) => void} [props.onClipCreate] Shows the Clip button (full match).
 * @param {(clip: PlayerClip) => void} [props.onClipOpen] A clip on the timeline was double-clicked, e.g. to open it in clip mode.
 * @param {string | null} [props.selectedClipId]
 * @param {string | null} [props.defaultSelectedClipId]
 * @param {(id: string | null) => void} [props.onSelectedClipChange]
 * @param {PlayerAnnotation[]} [props.annotations]
 * @param {(annotation: PlayerAnnotation) => void} [props.onAnnotationClick]
 * @param {(time: number) => void} [props.onAnnotate] Shows the Annotation button (clip mode): start annotating the paused frame.
 * @param {(time: number) => void} [props.onComment] Shows the Comment button beside it (clip mode): pauses, for the app to open its
 *   comment composer at this moment (e.g. PlaylistPanel's, through its composerRef).
 * @param {{ key: string, label: string }[]} [props.streams] Camera angles; more than one shows the picker.
 * @param {string} [props.stream]
 * @param {(key: string) => void} [props.onStreamChange]
 * @param {import('antd').MenuProps} [props.settingsMenu] Shows the Settings button.
 * @param {number[]} [props.rates]
 * @param {number} [props.span] Seconds across the full match's timeline to start with, 60 by default; zooming changes it.
 * @param {number} [props.frameRate] For stepping a new clip's ends a frame at a time. 25 by default.
 * @param {boolean} [props.shortcuts] Keyboard shortcuts on the page: Space, ←/→ (Shift: 10s), , and ., I, C, N, M, F, - and = (zoom), Enter and Esc (a new clip). On by default; turn off with more than one player on a page.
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
  onClipCreate,
  onClipOpen,
  selectedClipId,
  defaultSelectedClipId = null,
  onSelectedClipChange,
  annotations = [],
  onAnnotationClick,
  onAnnotate,
  onComment,
  streams,
  stream,
  onStreamChange,
  settingsMenu,
  rates = defaultRates,
  span = 60,
  frameRate = 25,
  shortcuts = true,
  defaultDraft = null,
  className,
  style,
}) {
  const { token } = antdTheme.useToken();
  const tokens = { ...preparePlayerTokens(token), ...useComponentTokens('Player') };
  const rootRef = useRef(null);
  const [barWidth, setBarWidth] = useState(0);
  const compact = barWidth > 0 && barWidth < compactBelow;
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
  const canAnnotate = inClip && Boolean(onAnnotate);
  const canComment = inClip && Boolean(onComment);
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
  const viewStart = inClip ? clip.start : windowStart;
  const viewSpan = inClip ? Math.max(clip.end - clip.start, frame) : matchSpan;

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

  // Switching mode lets go of a clip being made or picked.
  const [prevInClip, setPrevInClip] = useState(inClip);
  if (inClip !== prevInClip) {
    setPrevInClip(inClip);
    setDraft(null);
    if (selectedClipId === undefined) setOwnSelected(null);
  }

  // The playhead keeps inside a clip: the one open in clip mode, or the new one being set. Every move
  // of it goes through here.
  const bounds = inClip ? clip : draft;
  const within = (time) => (bounds ? Math.min(bounds.end, Math.max(bounds.start, time)) : time);
  const seek = (time) => onSeek(within(snap(time)));
  // Play from a clip's end starts it over; playing, it stops at its end (a new clip previews this way).
  const playPause = () => {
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

  // Clip (or I) pauses and lays a new clip from the playhead, 2 seconds long, with a handle at each
  // end and the Save clip card to name it. Its ends move only by their handles (dragged, or arrowed a
  // frame at a time); its body drags to move it whole. The playhead moves freely inside it (scrubbing,
  // seeking, frame steps, playing) but not out of it, and is pushed along by an end that passes it.
  // Enter saves; Esc lets go of it.
  const markClip = () => {
    if (!canClip || draft) return;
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
  // Move the whole new clip, keeping its length, inside the match; the playhead goes with it.
  const moveDraft = (start) => {
    if (!draft) return;
    const length = draft.end - draft.start;
    const next = Math.max(0, Math.min(snap(start), (duration || Infinity) - length));
    const offset = Math.min(length, Math.max(0, currentTime - draft.start));
    setDraft({ ...draft, start: next, end: next + length, edge: 'move' });
    onSeek(next + offset);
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

  // Comment (N): pause on the moment and hand over to the app's composer, which pins to it.
  const comment = () => {
    if (!canComment) return;
    onPause?.();
    onComment(currentTime);
  };

  const annotate = () => {
    if (!canAnnotate) return;
    onPause?.();
    onAnnotate(currentTime);
  };

  const onKeyDown = useStableCallback((e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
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
      case 'c':
      case 'C':
        run(annotate);
        break;
      case 'n':
      case 'N':
        if (canComment) run(comment);
        break;
      case 'm':
        if (onMutedChange) run(() => onMutedChange(!muted));
        break;
      case 'f':
        if (onFullscreenChange) run(onFullscreenChange);
        break;
      case 'Escape':
        if (draft) run(closeDraft);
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

  const timelineDraft = draft && { ...draft, label: `New clip · ${formatTime(draft.end - draft.start)}` };

  const tip = (title, keysLabel) => (keysLabel ? <ShortcutLabel keys={keysLabel}>{title}</ShortcutLabel> : title);
  // A tool: its name and key on the button, or, compact, an icon with them in its tooltip.
  const tool = ({ name, keys, icon, onClick, ...rest }) =>
    compact ? (
      <Tooltip title={tip(name, keys)}>
        <Button icon={icon} aria-label={name} aria-keyshortcuts={keys} onClick={onClick} {...rest} />
      </Tooltip>
    ) : (
      <Button icon={icon} aria-keyshortcuts={keys} onClick={onClick} {...rest}>
        <ShortcutLabel keys={keys}>{name}</ShortcutLabel>
      </Button>
    );

  return (
    <section
      ref={rootRef}
      className={['player-controls', className].filter(Boolean).join(' ')}
      aria-label="Player controls"
      style={{
        '--player-bar-bg': tokens.barBg,
        '--player-bar-border': tokens.barBorderColor,
        '--player-split': token.colorSplit,
        '--player-text': token.colorText,
        '--player-text-secondary': token.colorTextSecondary,
        '--player-tick': tokens.rulerTickColor,
        '--player-tick-label': tokens.rulerLabelColor,
        '--player-track-bg': tokens.trackBg,
        '--player-clip-bg': tokens.clipBg,
        '--player-clip-color': tokens.clipColor,
        '--player-clip-radius': `${tokens.clipBorderRadius}px`,
        '--player-clip-active-bg': tokens.clipActiveBg,
        '--player-clip-active-color': tokens.clipActiveColor,
        '--player-clip-selected-bg': tokens.clipSelectedBg,
        '--player-clip-selected-color': tokens.clipSelectedColor,
        '--player-clip-selected-border': tokens.clipSelectedBorderColor,
        '--player-clip-handle': tokens.clipHandleColor,
        '--player-clip-draft-bg': tokens.clipDraftBg,
        '--player-clip-draft-border': tokens.clipDraftBorderColor,
        '--player-clip-draft-color': tokens.clipDraftColor,
        '--player-clip-draft-handle': tokens.clipDraftHandleColor,
        '--player-playhead': tokens.playheadColor,
        '--player-playhead-time': tokens.playheadTimeColor,
        '--player-playhead-radius': `${tokens.playheadTimeBorderRadius}px`,
        '--player-marker-color': tokens.markerColor,
        '--player-marker-border': tokens.markerBorderColor,
        '--player-marker-hover-border': tokens.markerHoverBorderColor,
        '--player-marker-badge-bg': tokens.markerBadgeBg,
        '--player-marker-badge-border': tokens.markerBadgeBorderColor,
        '--player-card-bg': tokens.cardBg,
        '--player-card-radius': `${tokens.cardBorderRadius}px`,
        // The floating surfaces' shadow (its 1px outline is the card's edge).
        '--player-card-shadow': token.boxShadowSecondary,
        '--player-active-border': tokens.clipSelectedBorderColor,
        '--player-radius-xs': `${token.borderRadiusXS}px`,
        '--player-radius': `${token.borderRadius}px`,
        '--player-focus-ring': `${token.lineWidthFocus}px solid ${token.colorPrimaryBorder}`,
        '--player-duration': token.motionDurationMid,
        fontFamily: token.fontFamily,
        fontWeight: token.fontWeightNormal,
        letterSpacing: typography.style.letterSpacing,
        ...style,
      }}
    >
      <div className="player-row">
        <div className="player-row-start">
          {(canAnnotate || canComment || canClip) && (
            <div className="player-tools">
              {canAnnotate && tool({ name: 'Annotation', keys: 'C', icon: <FormatPainterOutlined />, onClick: annotate })}
              {canComment && tool({ name: 'Comment', keys: 'N', icon: <CommentOutlined />, onClick: comment })}
              {canClip && tool({ name: 'Clip', keys: 'I', icon: <ScissorOutlined />, onClick: markClip, className: 'player-clip-button', 'aria-pressed': Boolean(draft) })}
            </div>
          )}
          {(canAnnotate || canComment || canClip) && <span className="player-divider" aria-hidden />}
          {/* In a clip, its own time: from its start, out of its length. */}
          <span className="player-time">
            <span className="player-time-current">{formatTime(Math.max(0, currentTime - origin))}</span>
            <span className="player-time-total">/ {formatTime(inClip ? clip.end - clip.start : duration)}</span>
          </span>
        </div>

        <div className="player-transport">
          <Button type="text" aria-label="Back 10 seconds" aria-keyshortcuts="Shift+ArrowLeft" onClick={() => seek(currentTime - 10)}>
            −10s
          </Button>
          <Button type="text" aria-label="Back 1 second" aria-keyshortcuts="ArrowLeft" onClick={() => seek(currentTime - 1)}>
            −1s
          </Button>
          {onStep && (
            <Tooltip title={tip('Previous frame', ',')}>
              <Button type="text" icon={<StepBackwardOutlined />} aria-label="Previous frame" aria-keyshortcuts="," onClick={() => stepFrame(-1)} />
            </Tooltip>
          )}
          <Tooltip title={tip(playing ? 'Pause' : 'Play', 'Space')}>
            <Button
              type="primary"
              shape="circle"
              size="large"
              className="player-play"
              icon={playing ? <PauseOutlined /> : <CaretRightFilled />}
              aria-label={playing ? 'Pause' : 'Play'}
              aria-keyshortcuts="Space"
              onClick={playPause}
            />
          </Tooltip>
          {onStep && (
            <Tooltip title={tip('Next frame', '.')}>
              <Button type="text" icon={<StepForwardOutlined />} aria-label="Next frame" aria-keyshortcuts="." onClick={() => stepFrame(1)} />
            </Tooltip>
          )}
          <Button type="text" aria-label="Forward 1 second" aria-keyshortcuts="ArrowRight" onClick={() => seek(currentTime + 1)}>
            +1s
          </Button>
          <Button type="text" aria-label="Forward 10 seconds" aria-keyshortcuts="Shift+ArrowRight" onClick={() => seek(currentTime + 10)}>
            +10s
          </Button>
        </div>

        <div className="player-row-end">
          {!inClip && (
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
              trigger={['click']}
              menu={{
                items: rates.map((r) => ({ key: String(r), label: `${r}×` })),
                selectable: true,
                selectedKeys: [String(rate)],
                onClick: ({ key }) => onRateChange(Number(key)),
              }}
            >
              <Button type="text" aria-label={`Playback speed, ${rate}×`} className="player-rate">
                {rate}×
              </Button>
            </Dropdown>
          )}
          {settingsMenu && (
            <Dropdown trigger={['click']} menu={settingsMenu}>
              <Button type="text" icon={<SettingOutlined />} aria-label="Settings" />
            </Dropdown>
          )}
          {streams?.length > 1 && (
            <Dropdown
              trigger={['click']}
              menu={{
                items: streams.map((s) => ({ key: s.key, label: s.label })),
                selectable: true,
                selectedKeys: stream ? [stream] : [],
                onClick: ({ key }) => onStreamChange?.(key),
              }}
            >
              <Button aria-label={`Stream, ${streams.find((s) => s.key === stream)?.label ?? streams[0].label}`} className="player-stream">
                {streams.find((s) => s.key === stream)?.label ?? streams[0].label}
                <DownOutlined />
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
        origin={origin}
        // Full match: Figma's 10-second ticks, until zoomed in past a minute; then down to frames.
        minTick={inClip || matchSpan < 60 ? frame : 10}
        startRange={[0, lastStart]}
        // In a clip, the track is the clip itself; the full match shows its clips, and annotations
        // belong to clips.
        clips={inClip ? [clip] : clips}
        annotations={inClip ? annotations : []}
        draft={timelineDraft}
        onDraftEdge={canClip ? moveEdge : undefined}
        onDraftMove={canClip ? moveDraft : undefined}
        frame={frame}
        onZoom={inClip ? undefined : zoomBy}
        selectedClipId={inClip ? null : selected}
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
        onAnnotationClick={onAnnotationClick}
        onDragChange={setDragging}
        onPan={inClip ? undefined : pan}
        tokens={tokens}
      />

      {draft && (
        <div className="player-save-card-anchor">
          <SaveClipCard title={title} onTitleChange={setTitle} placeholder={placeholder} onDiscard={closeDraft} onSave={saveDraft} />
        </div>
      )}
    </section>
  );
}
