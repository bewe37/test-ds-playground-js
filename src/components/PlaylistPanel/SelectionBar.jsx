'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  CheckCircleFilled,
  CloseOutlined,
  DeleteOutlined,
  DownloadOutlined,
  FolderOutlined,
} from '@ant-design/icons';
import { Button, Tooltip, theme as antdTheme } from 'antd';
import { isApplePlatform, ShortcutLabel } from '../ShortcutLabel';
import { ExportClips } from './ExportClips';
import { countLabel } from './labels';
import { MoveClips } from './MoveClips';

// Prism "Playlist / Selection bar" (Figma 26283:57564). It floats 16px above the panel's bottom edge
// while clips are checked, in one of three states:
// - Default: the count and the actions. Move and Export open a popover above the bar
//   (State=Move, Export); Delete asks first, in the bar itself.
// - Delete: "Delete 3 clips?", Cancel and Delete.
// - Done: what the last action did, with Undo (⌘Z / Ctrl+Z), for a few seconds once the clips are unchecked.
// The bar and popover stay mounted, hidden and inert when closed, so they can fade out.

const actions = [
  { key: 'move', icon: <FolderOutlined />, label: 'Move to playlist', popover: true },
  { key: 'export', icon: <DownloadOutlined />, label: 'Export', popover: true },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

const popoverTitles = {
  move: (count) => `Move ${countLabel(count, 'clip')} to…`,
  export: (count) => `Export ${countLabel(count, 'clip')}`,
};

// Clicks in these don't close the popover: the menus and option lists its own controls open,
// which antd renders at the end of the page.
const ownPopups = '.ant-select-dropdown, .ant-dropdown';

/**
 * @typedef {object} DoneMessage
 * @property {'move' | 'export' | 'delete'} action
 * @property {string} message e.g. "Moved 3 clips to Tuesday team meeting"
 * @property {() => void} [undo]
 */

/**
 * @param {object} props
 * @param {import('./PlaylistPanel').Clip[]} props.clips The checked clips, in playlist order.
 * @param {DoneMessage} [props.done]
 * @param {(action: 'move' | 'export' | 'delete', details?: object) => void} props.onAction
 * @param {() => void} props.onClear
 * @param {() => void} props.onUndo
 * @param {() => void} props.onDoneEnd The Done message timed out.
 * @param {number} props.doneDuration
 * @param {object} props.options The popovers' content: playlists, exportResolutions, exportBitrates
 *   (see PlaylistPanel).
 */
export function SelectionBar({ clips, done, onAction, onClear, onUndo, onDoneEnd, doneDuration, options }) {
  const { token } = antdTheme.useToken();
  const barRef = useRef(null);
  const popoverRef = useRef(null);
  const triggerRefs = useRef({});
  const questionId = useId();
  const messageId = useId();
  const popoverTitleId = useId();
  const count = clips.length;
  const open = count > 0 || Boolean(done);

  const [popover, setPopover] = useState(null);
  const [confirming, setConfirming] = useState(false);
  // Opening the popover again starts it afresh (an empty search, every angle).
  const [openCount, setOpenCount] = useState(0);
  if (!count && (popover || confirming)) {
    setPopover(null);
    setConfirming(false);
  }
  // Which button's tooltip shows. Controlled, so none outlives the bar (it fades out from under the
  // pointer after an action, and the tooltip stayed behind on its own), or sits over an open popover.
  const [tip, setTip] = useState(null);
  if (tip && (!count || popover || confirming)) setTip(null);
  const tooltip = (key) => ({ open: tip === key, onOpenChange: (next) => setTip(next ? key : null) });

  // While the bar or popover fades out, it keeps what it showed rather than going blank or "0 selected".
  const mode = done ? 'done' : confirming ? 'delete' : 'default';
  const [shown, setShown] = useState({ mode, count, done });
  if (open && (shown.mode !== mode || shown.count !== count || shown.done !== done)) setShown({ mode, count, done });
  const [shownPopover, setShownPopover] = useState(popover);
  if (popover && popover !== shownPopover) setShownPopover(popover);

  const openPopover = (key) => {
    if (popover === key) {
      setPopover(null);
      return;
    }
    if (!popover) setOpenCount((n) => n + 1);
    setPopover(key);
  };

  const closePopover = (restoreFocus) => {
    if (restoreFocus) triggerRefs.current[popover]?.focus();
    setPopover(null);
  };

  const run = (action, details) => {
    setPopover(null);
    setConfirming(false);
    onAction(action, details);
  };

  const askDelete = () => {
    setPopover(null);
    setConfirming(true);
  };

  const cancelDelete = () => {
    setConfirming(false);
    // The Delete button is back once this renders.
    requestAnimationFrame(() => triggerRefs.current.delete?.focus());
  };

  // The popover takes focus: Move's search, or the popover itself.
  useEffect(() => {
    const el = popoverRef.current;
    if (!popover || !el) return;
    (popover === 'move' ? el.querySelector('input') : el)?.focus({ preventScroll: true });
  }, [popover, openCount]);

  // Delete's question takes focus on Cancel, the safe answer.
  const cancelRef = useRef(null);
  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  // A click anywhere else closes the popover, without moving focus.
  useEffect(() => {
    if (!popover) return undefined;
    const onPointerDown = (e) => {
      if (popoverRef.current?.contains(e.target) || barRef.current?.contains(e.target) || e.target.closest?.(ownPopups)) return;
      setPopover(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [popover]);

  // The Done message stays a few seconds, longer while it's pointed at or focused.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!done || hovered || focused || !Number.isFinite(doneDuration)) return undefined;
    const timer = setTimeout(onDoneEnd, doneDuration);
    return () => clearTimeout(timer);
  }, [done, hovered, focused, doneDuration, onDoneEnd]);

  // ⌘Z (Ctrl+Z) undoes while the message is up, unless a text field wants it for itself.
  useEffect(() => {
    if (!done?.undo) return undefined;
    const onKeyDown = (e) => {
      if (e.key.toLowerCase() !== 'z' || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, [contenteditable="true"]')) return;
      e.preventDefault();
      onUndo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [done, onUndo]);

  // Esc closes the popover (focus back on its button) or answers Delete's question with Cancel. An
  // open option list or menu inside gets it first.
  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (e.target.closest(`${ownPopups}, [role="combobox"][aria-expanded="true"]`)) return;
    if (popover) closePopover(true);
    else if (confirming) cancelDelete();
    else return;
    e.preventDefault();
  };

  const medium = { fontWeight: token.fontWeightNormal, whiteSpace: 'nowrap' };
  const divider = (style) => <span className="playlist-selection-divider" aria-hidden style={style} />;

  let content;
  if (shown.mode === 'done') {
    const { action, message, undo } = shown.done;
    content = (
      <>
        {action === 'delete' ? (
          <DeleteOutlined aria-hidden style={{ color: token.colorTextSecondary, fontSize: token.fontSizeLG }} />
        ) : (
          <CheckCircleFilled aria-hidden style={{ color: token.colorSuccess, fontSize: token.fontSizeLG }} />
        )}
        <span id={messageId} style={{ ...medium, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {message}
        </span>
        {undo && (
          <Button onClick={onUndo} aria-keyshortcuts={isApplePlatform() ? 'Meta+Z' : 'Control+Z'} style={{ flexShrink: 0 }}>
            Undo
          </Button>
        )}
      </>
    );
  } else if (shown.mode === 'delete') {
    content = (
      <>
        <span id={questionId} style={medium}>
          Delete {countLabel(shown.count, 'clip')}?
        </span>
        <Button ref={cancelRef} onClick={cancelDelete}>
          Cancel
        </Button>
        <Button type="primary" danger onClick={() => run('delete')}>
          Delete
        </Button>
      </>
    );
  } else {
    content = (
      <>
        {/* Tabular digits: the label keeps its width as the count changes. */}
        <span style={{ ...medium, paddingInlineEnd: token.paddingXS, fontVariantNumeric: 'tabular-nums' }}>{shown.count} selected</span>
        {divider({ marginInlineEnd: token.marginXXS })}
        {actions.map((action) => {
          const expanded = action.popover ? popover === action.key : undefined;
          return (
            <Tooltip key={action.key} title={action.label} {...tooltip(action.key)}>
              <Button
                ref={(el) => {
                  triggerRefs.current[action.key] = el;
                }}
                type="text"
                danger={action.danger}
                icon={action.icon}
                aria-label={action.label}
                aria-expanded={expanded}
                aria-haspopup={action.popover ? 'dialog' : undefined}
                className={expanded ? 'playlist-selection-active' : undefined}
                onClick={() => {
                  setTip(null);
                  if (action.popover) openPopover(action.key);
                  else askDelete();
                }}
              />
            </Tooltip>
          );
        })}
        {divider({ marginInline: token.marginXXS })}
        <Tooltip title={<ShortcutLabel keys="Esc">Clear selection</ShortcutLabel>} {...tooltip('clear')}>
          <Button type="text" icon={<CloseOutlined />} aria-label="Clear selection" aria-keyshortcuts="Escape" onClick={onClear} />
        </Tooltip>
      </>
    );
  }

  const barLabel =
    shown.mode === 'done' ? { 'aria-labelledby': messageId } : shown.mode === 'delete' ? { 'aria-labelledby': questionId } : { 'aria-label': 'Selected clips' };

  const popoverOpen = Boolean(popover);
  const popoverContent = {
    move: () => <MoveClips count={count} playlists={options.playlists} onMove={(playlistId) => run('move', { playlistId })} />,
    export: () => (
      <ExportClips clips={clips} resolutions={options.exportResolutions} bitrates={options.exportBitrates} onExport={(details) => run('export', details)} />
    ),
  };

  return (
    <>
      <div
        ref={popoverRef}
        role="dialog"
        aria-labelledby={popoverTitleId}
        tabIndex={-1}
        className="playlist-popover playlist-scroll"
        data-open={popoverOpen}
        inert={!popoverOpen}
        onKeyDown={onKeyDown}
        style={{
          gap: token.marginXS,
          padding: `${token.paddingSM}px ${token.padding}px`,
          borderRadius: token.borderRadiusLG,
          background: token.colorBgElevated,
          boxShadow: token.boxShadowSecondary,
        }}
      >
        {shownPopover && (
          <>
            <h3 id={popoverTitleId} style={{ ...medium, margin: 0, color: token.colorTextHeading, fontSize: token.fontSize, lineHeight: token.lineHeight }}>
              {popoverTitles[shownPopover](count || shown.count)}
            </h3>
            {/* Switching between actions swaps the content at once; reopening starts it afresh. */}
            <div key={`${shownPopover}-${openCount}`} className="playlist-popover-content" style={{ gap: token.marginXS }}>
              {popoverContent[shownPopover]()}
            </div>
          </>
        )}
      </div>

      <div
        ref={barRef}
        role="group"
        {...barLabel}
        className="playlist-selection"
        data-open={open}
        data-mode={shown.mode}
        inert={!open}
        onKeyDown={onKeyDown}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
        style={{ paddingInline: `${token.paddingSM}px ${token.paddingXS}px` }}
      >
        {/* A new state fades in, slightly blurred (see the CSS). Keyed by state, so a count change doesn't. */}
        <div
          key={shown.mode}
          className="playlist-selection-content"
          // Default: Figma's 2px between the bar's buttons, off the spacing scale. Delete and Done: marginXS.
          style={{ gap: shown.mode === 'default' ? 2 : token.marginXS }}
        >
          {content}
        </div>
      </div>
    </>
  );
}
