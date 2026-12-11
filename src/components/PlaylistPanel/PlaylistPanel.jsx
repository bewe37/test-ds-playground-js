'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftOutlined, DeleteOutlined, DownloadOutlined, EditOutlined, SearchOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Button, Input, Select, theme as antdTheme } from 'antd';
import { EmptyState } from '../EmptyState';
import { Tooltip } from '../Tooltip';
import { typography } from '../../theme';
import { usePlaylistTokens } from '../playlistTokens';
import { useMediaQuery } from '../useMediaQuery';
import { ClipDetail } from './ClipDetail';
import { ClipRow } from './ClipRow';
import { defaultExportBitrates, defaultExportResolutions } from './ExportClips';
import { AutoplayIcon } from './icons';
import { countLabel } from './labels';
import { ExportToast } from './ExportToast';
import { SelectionBar } from './SelectionBar';
import './PlaylistPanel.css';

// Prism "Playlist Panel" (Figma 26245:84992): a playlist's clips beside the player. A header with
// the playlist's actions, search and sort, then the clips; checking clips brings up the selection
// bar. Double-clicking a clip (or Open clip in its menu) opens it in the panel: State=Single Clip
// Selected (see ClipDetail). It fills the width it's given (480 in Figma) and adapts to narrower
// containers.

/**
 * @typedef {object} Clip
 * @property {string} id
 * @property {string} title
 * @property {string} [match] e.g. "South Africa vs New Zealand"
 * @property {string} [time] Match time, "mm:ss" or "h:mm:ss".
 * @property {string} [period] e.g. "1st half", after the time in the export list.
 * @property {string} [duration] e.g. "0:10"
 * @property {string[]} [angles] The camera angles recorded, e.g. ["Primary", "TX", "Wide"].
 * @property {string} [thumbnail] Image URL.
 * @property {{ name: string, avatar?: string }[]} [commenters]
 * @property {string} [caption] What happens in it, shown when it's opened.
 * @property {string} [addedBy]
 * @property {string} [addedAt] How long ago, e.g. "2m ago".
 * @property {import('./Comment').ClipComment[]} [comments]
 */

/**
 * Runs an action on the checked clips. For move, export and delete, the bar then says what happened;
 * return a function (or a promise of one) to offer Undo, which calls it and checks the clips again.
 * @typedef {(
 *   action: 'move' | 'export' | 'delete',
 *   ids: string[],
 *   details?: { playlistId?: string | null }
 *     | { angles: Record<string, string[]>, resolution: string, bitrate: string, files: number },
 * ) => void | (() => void) | Promise<void | (() => void)>} SelectionAction
 */

/**
 * @typedef {object} PlaylistPanelProps
 * @property {string} title
 * @property {Clip[]} clips In playlist order.
 * @property {string} [playingId]
 * @property {(clip: Clip) => void} [onPlay]
 * @property {string[]} [selectedIds] Controlled selection.
 * @property {string[]} [defaultSelectedIds]
 * @property {(ids: string[]) => void} [onSelectedIdsChange]
 * @property {SelectionAction} [onSelectionAction] What the selection bar does with the checked clips.
 * @property {import('./MoveClips').PlaylistTarget[]} [playlists] Where Move can send clips.
 * @property {{ value: string, label: string, disabled?: boolean }[]} [exportResolutions]
 * @property {{ value: string, label: string }[]} [exportBitrates]
 * @property {import('./ExportToast').ExportJob | null} [exportJob] The export in progress or ready,
 *   shown docked at the bottom of the panel. The app makes it after an export (from the selection
 *   bar or the header's Export) and updates it as files finish.
 * @property {() => void} [onExportCancel]
 * @property {string} [exportHref] Where the export is kept (the Files page): the ready toast links to it.
 * @property {() => void} [onExportOpen] Its link was followed (a plain click): the app goes there itself,
 *   without reloading the page.
 * @property {(files: import('./ExportToast').ExportFile[]) => void} [onExportDownload] Download all was
 *   pressed: the toast has handed the files (the job's url, or each file's) to the browser's own
 *   downloads, and closes (onExportDismiss).
 * @property {() => void} [onExportDismiss] Closes the toast: from its close button, or after Download all.
 * @property {number} [doneDuration] How long the bar shows what an action did, in ms (6000).
 *   `Infinity` keeps it until clips are checked again.
 * @property {(ids: string[], clip: Clip) => void} [onReorder] The playlist's new order after a
 *   clip is dragged or moved; without it, clips can't be moved.
 * @property {import('antd').MenuProps['items']} [clipMenuItems] The clip's More menu, after the move items.
 * @property {(key: string, clip: Clip) => void} [onClipAction]
 * @property {() => void} [onBack]
 * @property {() => void} [onRename] Rename the playlist the app's own way (the pencil calls it).
 * @property {(title: string) => void} [onTitleChange] Renames it in place instead: the pencil, or double-clicking the title,
 *   turns the title into a field in the same type and place; Enter or clicking away keeps it, Esc puts it back.
 * @property {boolean} [autoplay]
 * @property {(autoplay: boolean) => void} [onAutoplayChange]
 * @property {() => void} [onExport] Export the whole playlist.
 * @property {() => void} [onShare]
 * @property {string | null} [openClipId] The clip open in the panel (controlled); null shows the list.
 * @property {string} [defaultOpenClipId]
 * @property {(id: string | null) => void} [onOpenClipChange]
 * @property {import('react').RefObject<HTMLTextAreaElement>} [composerRef] An open clip's comment box: focus it to start a comment
 *   (e.g. from the player's Comment button).
 * @property {{ id: string, key: number } | null} [highlightedComment] A comment in the open clip to point out: it scrolls into view
 *   and lights for a moment (again with each new `key`), e.g. when its annotation is picked on the timeline.
 * @property {{ name: string, avatar?: string }} [user] Who's commenting.
 * @property {string} [currentTime] Where the video is, e.g. "0:24": a new comment can be pinned there.
 * @property {(clip: Clip, time: string, comment?: import('./Comment').ClipComment) => void} [onSeek] A comment's time was clicked (with the comment).
 * @property {(clip: Clip, comment: { text?: string, voice?: import('./VoiceNote').VoiceClip, time?: string }) => void} [onComment]
 *   A written comment, or a voice note recorded in the composer (its blob to upload, and a blob: URL
 *   that plays it until the app has its own).
 * @property {(clip: Clip, comment: import('./Comment').ClipComment, emoji: string) => void} [onReact]
 * @property {(key: string, comment: import('./Comment').ClipComment, clip: Clip) => void} [onCommentAction]
 * @property {(clip: Clip, caption: string) => void} [onCaptionChange] Lets an open clip's description be added and changed in place.
 * @property {(clip: Clip) => void} [onEditClip] Shows Edit details on an open clip.
 * @property {(clip: Clip) => void} [onRenameClip]
 * @property {string} [className]
 * @property {import('react').CSSProperties} [style]
 */

const sortOptions = [
  { value: 'custom', label: 'Custom order' },
  { value: 'time', label: 'Match time' },
  { value: 'title', label: 'Title' },
];

// "39:47" or "1:02:05" in seconds; clips without a time sort last.
function seconds(time) {
  if (!time) return Infinity;
  return time.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

const sorters = {
  time: (a, b) => seconds(a.time) - seconds(b.time),
  title: (a, b) => a.title.localeCompare(b.title),
};

const defaultClipMenuItems = [
  { key: 'rename', icon: <EditOutlined />, label: 'Rename' },
  { type: 'divider' },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

// The ids with one moved to `index`, a position in the list as it was (0 is the top).
function moveTo(ids, id, index) {
  const from = ids.indexOf(id);
  const next = ids.filter((other) => other !== id);
  next.splice(index > from ? index - 1 : index, 0, id);
  return next;
}

// A handler that keeps its identity across renders but always runs the latest version, so the
// memoized rows don't re-render just because a handler was made again.
function useStableCallback(fn) {
  const ref = useRef(fn);
  useLayoutEffect(() => {
    ref.current = fn;
  });
  return useCallback((...args) => ref.current(...args), []);
}

// The panel's strong ease-out (--pl-ease-out), for the motion run from script.
const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';

// The playlist's title, renamed in place: the same text, as a field, where it stood, so nothing moves.
// Its fill and a 4px pad either side (taken back by the margin) mark it as editable while it is.
function EditableTitle({ id, value, onChange, style, editing, onEditingChange }) {
  const [draft, setDraft] = useState(value);
  const done = (keep) => {
    const next = draft.trim();
    if (keep && next && next !== value) onChange(next);
    onEditingChange(false);
  };
  if (!editing) {
    return (
      <h2 id={id} style={style} onDoubleClick={() => onEditingChange(true)}>
        {value}
      </h2>
    );
  }
  return (
    <input
      // Opened by the pencil (or a double-click) to type into.
      autoFocus
      className="playlist-panel-title-input"
      aria-label="Playlist name"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={() => done(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') done(true);
        else if (e.key === 'Escape') {
          e.stopPropagation();
          done(false);
        }
      }}
      style={style}
    />
  );
}

function rowOf(list, id) {
  return list?.querySelector(`[data-clip-id="${CSS.escape(id)}"]`);
}

// Where each row sits now, to animate from once the list has re-ordered.
function rowTops(list) {
  return new Map([...(list?.querySelectorAll('[data-clip-id]') ?? [])].map((row) => [row.dataset.clipId, row.getBoundingClientRect().top]));
}

// A brief wash of the selection colour that fades back to the row's own background.
function flash(row) {
  row.animate([{ backgroundColor: getComputedStyle(row).getPropertyValue('--pl-flash'), offset: 0 }], { duration: 900, easing: 'ease-out' });
}

/** @param {PlaylistPanelProps} props */
export function PlaylistPanel({
  title,
  clips,
  playingId,
  onPlay,
  selectedIds,
  defaultSelectedIds = [],
  onSelectedIdsChange,
  onSelectionAction,
  playlists = [],
  exportResolutions = defaultExportResolutions,
  exportBitrates = defaultExportBitrates,
  doneDuration = 6000,
  exportJob = null,
  exportHref,
  onExportOpen,
  onExportCancel,
  onExportDismiss,
  onExportDownload,
  onReorder,
  clipMenuItems = defaultClipMenuItems,
  onClipAction,
  onBack,
  onRename,
  onTitleChange,
  autoplay = false,
  onAutoplayChange,
  onExport,
  onShare,
  openClipId,
  highlightedComment,
  defaultOpenClipId,
  onOpenClipChange,
  composerRef,
  user = { name: 'You' },
  currentTime,
  onSeek,
  onComment,
  onReact,
  onCommentAction,
  onEditClip,
  onCaptionChange,
  onRenameClip,
  className,
  style,
}) {
  const { token } = antdTheme.useToken();
  const pl = usePlaylistTokens();
  const titleId = useId();
  const listRef = useRef(null);
  // The last clip checked or unchecked: Shift+click selects from here.
  const anchorRef = useRef(null);
  const [query, setQuery] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [sort, setSort] = useState('custom');
  const [ownSelected, setOwnSelected] = useState(defaultSelectedIds);
  const selected = selectedIds ?? ownSelected;

  // What the last action did, shown in the bar until it times out or clips are checked again.
  const [done, setDone] = useState(null);

  const setSelected = (ids) => {
    if (selectedIds === undefined) setOwnSelected(ids);
    if (ids.length) setDone(null);
    onSelectedIdsChange?.(ids);
  };

  // Each clip keeps its playlist position however the list is searched or sorted.
  const positions = useMemo(() => new Map(clips.map((clip, i) => [clip.id, i + 1])), [clips]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const found = q
      ? clips.filter((clip) => [clip.title, clip.match, ...(clip.commenters ?? []).map((c) => c.name)].some((text) => text?.toLowerCase().includes(q)))
      : clips;
    return sorters[sort] ? [...found].sort(sorters[sort]) : found;
  }, [clips, query, sort]);

  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  // The handlers every row shares (see useStableCallback).
  const toggle = useStableCallback((clip, checked, shiftKey) => {
    const from = shiftKey ? visible.findIndex((c) => c.id === anchorRef.current) : -1;
    const ids = new Set(selected);
    if (from === -1) {
      if (checked) ids.add(clip.id);
      else ids.delete(clip.id);
    } else {
      const to = visible.findIndex((c) => c.id === clip.id);
      for (const c of visible.slice(Math.min(from, to), Math.max(from, to) + 1)) {
        if (checked) ids.add(c.id);
        else ids.delete(c.id);
      }
    }
    anchorRef.current = clip.id;
    // Keep playlist order, so actions get the clips in the order they play.
    setSelected(clips.filter((c) => ids.has(c.id)).map((c) => c.id));
  });
  const play = useStableCallback((clip) => onPlay?.(clip));
  const menuAction = useStableCallback((key, clip) => onClipAction?.(key, clip));

  // Clearing from the bar hides it, so focus moves to the list rather than falling to the page.
  const clearSelection = (restoreFocus) => {
    setSelected([]);
    anchorRef.current = null;
    if (restoreFocus) listRef.current?.focus();
  };

  // Clips move only in custom order with no search on; otherwise a row's place on screen isn't its
  // place in the playlist, and "up" would be ambiguous.
  const canReorder = Boolean(onReorder) && sort === 'custom' && !query.trim();
  const [moveNote, setMoveNote] = useState('');
  // How the next move shows once the list has re-ordered. Focus goes with the row (re-inserting it
  // drops focus). A drop glides the rows into place from where they were; a menu move scrolls the
  // row into view and flashes it, since it may land far away. Alt+↑/↓ is instant: keyboard moves
  // repeat, and focus already shows where the row went.
  const moveFx = useRef(null);

  // Moves a clip to `index`, a position in the playlist as it is now (0 is the top).
  const move = (clip, index, via) => {
    const ids = clips.map((c) => c.id);
    const next = moveTo(ids, clip.id, index);
    if (next.every((id, i) => id === ids[i])) return;
    moveFx.current = { id: clip.id, via, tops: via === 'drag' ? rowTops(listRef.current) : null };
    setMoveNote(`${clip.title} moved to position ${next.indexOf(clip.id) + 1} of ${next.length}.`);
    onReorder(next, clip);
  };
  // In custom order with no search, a row's index in the list is its index in the playlist.
  const moveRow = useStableCallback((clip, index, where, via) => move(clip, { top: 0, up: index - 1, down: index + 2 }[where], via));

  useLayoutEffect(() => {
    const fx = moveFx.current;
    const list = listRef.current;
    if (!fx || !list) return;
    moveFx.current = null;
    const row = rowOf(list, fx.id);
    row?.querySelector('.media-card-title')?.focus({ preventScroll: true });
    if (fx.via === 'drag') {
      if (reducedMotion) return;
      for (const [id, top] of rowTops(list)) {
        const from = fx.tops.get(id);
        if (from !== undefined && from !== top) {
          rowOf(list, id).animate([{ transform: `translateY(${from - top}px)` }, { transform: 'none' }], { duration: 150, easing: easeOut });
        }
      }
    } else if (fx.via === 'menu') {
      row?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
      if (row) flash(row);
    } else {
      row?.scrollIntoView({ block: 'nearest' });
    }
  }, [clips, reducedMotion]);

  // Dragging a row: where it would land, as a line before or after the row under the pointer.
  /** @type {[{ id: string, overId?: string, side?: 'before' | 'after' } | null, Function]} */
  const [drag, setDrag] = useState(null);
  const dragStart = useStableCallback((e, clip) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', clip.title);
    setDrag({ id: clip.id });
  });
  const dragOver = useStableCallback((e, clip) => {
    if (!drag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const box = e.currentTarget.getBoundingClientRect();
    const side = e.clientY < box.top + box.height / 2 ? 'before' : 'after';
    // Fires many times a second: only a new spot re-renders.
    setDrag((current) => (current && (current.overId !== clip.id || current.side !== side) ? { ...current, overId: clip.id, side } : current));
  });
  const dragDrop = useStableCallback((e, index) => {
    e.preventDefault();
    const dragged = clips.find((c) => c.id === drag?.id);
    if (dragged && drag.side) move(dragged, index + (drag.side === 'after' ? 1 : 0), 'drag');
    setDrag(null);
  });
  const dragEnd = useStableCallback(() => setDrag(null));
  const rowDrag = useMemo(() => ({ start: dragStart, over: dragOver, drop: dragDrop, end: dragEnd }), [dragStart, dragOver, dragDrop, dragEnd]);

  // The drop line, unless dropping there would leave the clip where it is.
  const dropSide = (index) => {
    if (!drag?.side || drag.overId !== clips[index]?.id) return undefined;
    const neighbour = clips[drag.side === 'before' ? index - 1 : index + 1];
    return drag.id === clips[index].id || neighbour?.id === drag.id ? undefined : drag.side;
  };

  // Clips leaving the playlist (deleted, or moved to another) fade and fold away rather than vanish,
  // so the rows below close the gap instead of jumping. Clips coming back (Undo) fade in and flash. A
  // search or sort just re-lists: that changes with every keystroke.
  const [seen, setSeen] = useState({ clips, visible });
  const [leaving, setLeaving] = useState(null);
  const [arrived, setArrived] = useState(null);
  if (clips !== seen.clips || visible !== seen.visible) {
    if (clips !== seen.clips) {
      const now = new Map(clips.map((c) => [c.id, c]));
      const before = new Set(seen.clips.map((c) => c.id));
      const gone = seen.visible.some((c) => !now.has(c.id));
      // The list as it was, the leaving rows marked, until they've folded away.
      setLeaving(gone && !reducedMotion ? seen.visible.map((c) => ({ clip: now.get(c.id) ?? c, leaving: !now.has(c.id) })) : null);
      const back = clips.filter((c) => !before.has(c.id)).map((c) => c.id);
      if (back.length) setArrived(back);
    }
    setSeen({ clips, visible });
  }
  const rows = leaving ?? visible.map((clip) => ({ clip, leaving: false }));

  // The list's scrollbar takes its width out of the rows (0 where scrollbars overlay the content).
  // Its padding gives that width back, so rows end where the toolbar does and More lines up with Sort.
  const hasList = rows.length > 0;
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    // On the panel, so an open clip's comments line up the same way.
    const measure = () => list.closest('.playlist-panel').style.setProperty('--pl-scrollbar', `${list.offsetWidth - list.clientWidth}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [hasList]);

  useLayoutEffect(() => {
    if (!leaving) return undefined;
    const folds = [...(listRef.current?.querySelectorAll('[data-leaving]') ?? [])].map((row) =>
      row.animate(
        // To nothing, taking the 2px gap after it too.
        [{ height: `${row.offsetHeight}px` }, { height: '0px', paddingBlock: '0px', marginBlockEnd: '-2px', opacity: 0 }],
        { duration: 160, easing: easeOut, fill: 'forwards' },
      ),
    );
    let current = true;
    Promise.all(folds.map((fold) => fold.finished)).then(
      () => current && setLeaving(null),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [leaving]);

  useLayoutEffect(() => {
    for (const id of arrived ?? []) {
      const row = rowOf(listRef.current, id);
      if (!row) continue;
      row.animate(
        [
          { opacity: 0, transform: reducedMotion ? 'none' : 'translateY(4px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 200, easing: easeOut },
      );
      flash(row);
    }
  }, [arrived, reducedMotion]);

  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    // In an open clip, Esc goes back to the list, unless a field or popup has it.
    if (openClip) {
      if (e.target.closest('input, textarea, [role="combobox"], .ant-dropdown')) return;
      e.preventDefault();
      closeClipView();
      return;
    }
    if (!selected.length) return;
    // Esc belongs to a text field or open popup first; on a row's checkbox it clears the selection.
    if (e.target.closest('input:not([type="checkbox"]), textarea, [role="combobox"], .ant-dropdown, .ant-select-dropdown')) return;
    clearSelection(e.currentTarget.querySelector('.playlist-selection')?.contains(e.target));
  };

  const selectionOpen = selected.length > 0;
  // The export toast's height: the selection bar and the list's end sit clear of it.
  const [exportHeight, setExportHeight] = useState(0);
  const selectedClips = useMemo(() => clips.filter((clip) => selectedSet.has(clip.id)), [clips, selectedSet]);

  const doneMessage = (action, details) => {
    const what = countLabel(selected.length, 'clip');
    if (action === 'delete') return `Deleted ${what}`;
    const playlist = playlists.find((p) => p.id === details.playlistId);
    return playlist ? `Moved ${what} to ${playlist.name}` : `Moved ${what} to a new playlist`;
  };

  const runAction = (action, details) => {
    const ids = selected;
    const result = onSelectionAction?.(action, ids, details);
    setSelected([]);
    anchorRef.current = null;
    // The bar's buttons are gone; focus waits on the list.
    listRef.current?.focus({ preventScroll: true });
    // An export reports itself in the export toast (exportJob), not the bar.
    if (action === 'export') return;
    const message = { action, ids, message: doneMessage(action, details) };
    if (typeof result === 'function') {
      setDone({ ...message, undo: result });
      return;
    }
    setDone(message);
    // Undo can arrive later, once the app has saved the change.
    Promise.resolve(result).then((undo) => {
      if (typeof undo === 'function') setDone((current) => (current === message ? { ...message, undo } : current));
    });
  };

  // Undo puts the clips back (the app does that) and checks them again, to try something else.
  const undoRef = useRef(null);
  useEffect(() => {
    undoRef.current = () => {
      if (!done?.undo) return;
      done.undo();
      setSelected(done.ids);
    };
  });
  const undo = useCallback(() => undoRef.current?.(), []);
  const endDone = useCallback(() => setDone(null), []);

  // The export toast is going: if focus is in it, it waits on the list rather than falling to the page.
  const closeExport = (handler) => {
    if (document.activeElement?.closest('.playlist-export')) listRef.current?.focus({ preventScroll: true });
    handler?.();
  };

  // One clip opened from the list (double-click, or its More menu), replacing the list until Back.
  const [ownOpenId, setOwnOpenId] = useState(defaultOpenClipId ?? null);
  const openId = openClipId !== undefined ? openClipId : ownOpenId;
  const openClip = openId ? clips.find((clip) => clip.id === openId) : undefined;
  const openIndex = openClip ? clips.indexOf(openClip) : -1;
  const titleRef = useRef(null);
  // The list's scroll position and the row to return to, kept while a clip is open.
  const listReturn = useRef(null);

  // The view swaps at once, with no slide: opening clips and stepping through them is quick and often.
  const setOpen = (id) => {
    if (id && !openId) listReturn.current = { scrollTop: listRef.current?.scrollTop ?? 0, id };
    if (openClipId === undefined) setOwnOpenId(id);
    onOpenClipChange?.(id);
  };
  const openClipView = useStableCallback((clip) => setOpen(clip.id));
  // Stepping to another clip plays it too: the panel is about the clip on screen.
  const step = (offset) => {
    const clip = clips[openIndex + offset];
    setOpen(clip.id);
    onPlay?.(clip);
  };
  const closeClipView = () => setOpen(null);

  // Opening a clip puts focus on its title; going back puts it on the clip's row, where the list was.
  // Opened from elsewhere (an annotation picked on the timeline), focus stays where you're working.
  const rootRef = useRef(null);
  useLayoutEffect(() => {
    if (openClip) {
      const active = document.activeElement;
      if (!active || active === document.body || rootRef.current?.contains(active)) titleRef.current?.focus({ preventScroll: true });
      return;
    }
    const back = listReturn.current;
    if (!back || !listRef.current) return;
    listReturn.current = null;
    listRef.current.scrollTop = back.scrollTop;
    rowOf(listRef.current, back.id)?.querySelector('.media-card-title')?.focus({ preventScroll: true });
    // Keyed by the open clip only: a re-render of the same view doesn't move focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openClip?.id]);

  return (
    <section
      ref={rootRef}
      aria-labelledby={titleId}
      className={['playlist-panel', className].filter(Boolean).join(' ')}
      onKeyDown={onKeyDown}
      style={{
        '--pl-bg': pl.panelBg,
        '--pl-border': pl.panelBorderColor,
        '--pl-item-hover-bg': pl.itemHoverBg,
        '--pl-item-active-bg': pl.itemActiveBg,
        '--pl-item-radius': `${pl.itemBorderRadius}px`,
        '--pl-index-color': pl.itemIndexColor,
        '--pl-title-color': pl.itemTitleColor,
        '--pl-description-color': pl.itemDescriptionColor,
        '--pl-thumbnail-bg': pl.thumbnailBg,
        '--pl-thumbnail-radius': `${pl.thumbnailBorderRadius}px`,
        '--pl-thumbnail-outline': pl.thumbnailOutline,
        '--pl-badge-bg': pl.thumbnailBadgeBg,
        '--pl-badge-color': pl.thumbnailBadgeColor,
        '--pl-badge-radius': `${pl.thumbnailBadgeBorderRadius}px`,
        '--pl-badge-inset': `${token.paddingXXS}px`,
        '--pl-focus': token.colorPrimary,
        '--pl-flash': token.controlItemBgActive,
        '--pl-time-color': pl.timestampColor,
        '--pl-time-bg': pl.timestampBg,
        '--pl-chip-border': token.colorBorder,
        '--pl-comment-color': pl.commentColor,
        '--pl-comment-meta-color': pl.commentMetaColor,
        '--pl-composer-bg': pl.composerBg,
        '--pl-composer-active-bg': pl.composerActiveBg,
        '--pl-composer-active-border': pl.composerActiveBorderColor,
        '--pl-composer-placeholder': pl.composerPlaceholderColor,
        // An inline edit's fill: the playlist's title, and a clip's description.
        '--pl-title-edit-bg': token.colorFillTertiary,
        '--pl-voice-wave': pl.voiceWaveColor,
        '--pl-voice-rest': pl.voiceWaveRestColor,
        '--pl-voice-recording': pl.voiceRecordingColor,
        '--pl-line': `${token.lineWidth}px`,
        '--pl-gutter': `${token.margin}px`,
        // Room the export toast takes at the bottom, with marginSM above it.
        '--pl-dock': exportHeight ? `${exportHeight + token.marginSM}px` : '0px',
        '--pl-bar-bg': token.colorBgElevated,
        '--pl-bar-radius': `${token.borderRadiusLG}px`,
        '--pl-bar-shadow': token.boxShadowSecondary,
        '--pl-bar-active': token.colorBgTextHover,
        '--pl-split': token.colorSplit,
        '--pl-disabled': token.colorTextDisabled,
        '--pl-scroll-thumb': token.colorFill,
        '--pl-scroll-thumb-hover': token.colorTextQuaternary,
        gap: token.margin,
        // antd sets these on its own components only; the panel's headings, rows and text need them too.
        fontFamily: token.fontFamily,
        fontSize: token.fontSize,
        color: token.colorText,
        letterSpacing: typography.style.letterSpacing,
        ...style,
      }}
    >
      {openClip && (
        // Keyed by clip, so stepping to the next one starts its comment afresh.
        <div key={openClip.id} className="playlist-view" style={{ gap: token.margin }}>
          <ClipDetail
            clip={openClip}
            position={openIndex + 1}
            total={clips.length}
            onBack={closeClipView}
            onPrev={openIndex > 0 ? () => step(-1) : undefined}
            onNext={openIndex < clips.length - 1 ? () => step(1) : undefined}
            onRename={onRenameClip && (() => onRenameClip(openClip))}
            onEdit={onEditClip && (() => onEditClip(openClip))}
            onCaptionChange={onCaptionChange && ((caption) => onCaptionChange(openClip, caption))}
            user={user}
            currentTime={currentTime}
            onSeek={(time, comment) => onSeek?.(openClip, time, comment)}
            onComment={(comment) => onComment?.(openClip, comment)}
            onReact={(comment, emoji) => onReact?.(openClip, comment, emoji)}
            onCommentAction={(key, comment) => onCommentAction?.(key, comment, openClip)}
            composerRef={composerRef}
            highlightedComment={highlightedComment}
            titleRef={titleRef}
            titleId={titleId}
          />
        </div>
      )}

      {/* The list stays mounted while a clip is open, hidden, so its search, sort and checks hold. */}
      <div className="playlist-view" hidden={Boolean(openClip)} style={{ gap: token.margin }}>
        <header className="playlist-panel-header" style={{ gap: token.marginXS }}>
          {onBack && (
            <Tooltip title="Back">
              {/* 14px, as the pencil beside the title: a full 16px arrow reads bigger than the header's other icons. */}
              <Button type="text" icon={<ArrowLeftOutlined style={{ fontSize: token.fontSize }} />} aria-label="Back" onClick={onBack} />
            </Tooltip>
          )}
          <div className="playlist-panel-title" style={{ gap: token.marginXXS }}>
            {/* Figma's Text LG/Normal. */}
            <EditableTitle
              key={editingTitle ? 'editing' : title}
              id={titleId}
              value={title}
              onChange={(next) => onTitleChange?.(next)}
              editing={editingTitle}
              onEditingChange={(on) => setEditingTitle(Boolean(onTitleChange) && on)}
              style={{
                color: token.colorText,
                fontSize: token.fontSizeLG,
                lineHeight: token.lineHeightLG,
                fontWeight: token.fontWeightNormal,
                '--pl-title-edit-bg': token.colorFillTertiary,
              }}
            />
            {(onTitleChange || onRename) && !editingTitle && (
              <Tooltip title="Rename">
                {/* A link button: no fill on hover, only its colour, as an inline edit's pencil beside a title. */}
                <Button
                  color="default"
                  variant="link"
                  size="small"
                  icon={<EditOutlined />}
                  aria-label="Rename playlist"
                  onClick={onTitleChange ? () => setEditingTitle(true) : onRename}
                />
              </Tooltip>
            )}
          </div>
          <div className="playlist-panel-actions" style={{ gap: token.marginXXS }}>
            {onAutoplayChange && (
              <Tooltip title={autoplay ? 'Autoplay is on' : 'Autoplay is off'}>
                <Button
                  type="text"
                  icon={<AutoplayIcon on={autoplay} />}
                  aria-label="Autoplay"
                  aria-pressed={autoplay}
                  onClick={() => onAutoplayChange(!autoplay)}
                />
              </Tooltip>
            )}
            {onExport && (
              <Tooltip title="Export playlist">
                <Button type="text" icon={<DownloadOutlined />} aria-label="Export playlist" onClick={onExport} />
              </Tooltip>
            )}
            {onShare && (
              <Tooltip title="Share playlist">
                <Button type="text" icon={<ShareAltOutlined />} aria-label="Share playlist" onClick={onShare} />
              </Tooltip>
            )}
          </div>
        </header>

        <div className="playlist-panel-body" style={{ gap: token.marginXS }}>
          <div className="playlist-panel-toolbar" role="search" style={{ gap: token.marginXS }}>
            <Input
              variant="filled"
              allowClear
              prefix={<SearchOutlined aria-hidden />}
              placeholder="Search clips, players or comments"
              aria-label="Search clips"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="playlist-panel-search"
            />
            <Select aria-label="Sort clips" prefix="Sort:" options={sortOptions} value={sort} onChange={setSort} className="playlist-panel-sort" />
          </div>

          {/* Announces how many clips a search leaves, and how many are checked, without moving focus. */}
          <p className="playlist-sr-only" aria-live="polite">
            {query.trim() ? `${visible.length} of ${clips.length} clips. ` : ''}
            {selected.length ? `${selected.length} selected.` : ''}
          </p>
          {/* Where a moved clip landed: a drag or a shortcut moves it without moving focus with it. */}
          <p className="playlist-sr-only" aria-live="polite">
            {moveNote}
          </p>
          {/* What a selection action did, and whether it can be undone. */}
          <p className="playlist-sr-only" aria-live="polite">
            {done ? `${done.message}.${done.undo ? ' Undo available.' : ''}` : ''}
          </p>

          {hasList ? (
            <ol
              ref={listRef}
              tabIndex={-1}
              aria-label="Clips"
              className="playlist-clips playlist-scroll"
              data-selecting={selectionOpen || Boolean(done) || undefined}
              // Figma's 2px between rows, off the spacing scale.
              style={{ gap: 2 }}
            >
              {rows.map(({ clip, leaving: isLeaving }, index) => (
                <ClipRow
                  key={clip.id}
                  clip={clip}
                  index={index}
                  position={positions.get(clip.id)}
                  playing={clip.id === playingId}
                  selected={selectedSet.has(clip.id)}
                  onToggle={toggle}
                  onPlay={play}
                  menuItems={clipMenuItems}
                  onMenuAction={menuAction}
                  onOpen={openClipView}
                  reorderable={Boolean(onReorder)}
                  canMove={canReorder}
                  first={index === 0}
                  last={index === clips.length - 1}
                  onMove={moveRow}
                  drag={rowDrag}
                  dragging={drag?.id === clip.id}
                  dropSide={canReorder ? dropSide(index) : undefined}
                  leaving={isLeaving}
                />
              ))}
            </ol>
          ) : clips.length ? (
            // A search that finds none: just that, and the way back.
            <div className="playlist-empty playlist-no-match" style={{ color: token.colorTextSecondary }}>
              <p>No clips match “{query.trim()}”</p>
              <Button onClick={() => setQuery('')}>Clear search</Button>
            </div>
          ) : (
            // None yet: the playlist's card tray, its grooves bare, a dashed card where the first clip goes.
            <div className="playlist-empty">
              <EmptyState
                figure="slots"
                plate={pl.panelBg}
                title="No clips yet"
                description="Clip moments from the match: press Clip under the video, then mark where each one starts and ends."
              />
            </div>
          )}
        </div>
      </div>

      <ExportToast
        job={exportJob}
        selecting={selectionOpen}
        onCancel={() => closeExport(onExportCancel)}
        onDismiss={() => closeExport(onExportDismiss)}
        onDownload={onExportDownload}
        filesHref={exportHref}
        onOpenFiles={onExportOpen}
        onHeightChange={setExportHeight}
      />

      <SelectionBar
        // The bar belongs to the list: it steps aside while a clip is open.
        clips={openClip ? [] : selectedClips}
        done={done}
        doneDuration={doneDuration}
        onAction={runAction}
        onClear={() => clearSelection(true)}
        onUndo={undo}
        onDoneEnd={endDone}
        options={{ playlists, exportResolutions, exportBitrates }}
      />
    </section>
  );
}
