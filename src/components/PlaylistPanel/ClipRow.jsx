'use client';

import { memo } from 'react';
import { ArrowDownOutlined, ArrowUpOutlined, ExpandAltOutlined, VerticalAlignTopOutlined } from '@ant-design/icons';
import { submenuArrow } from '../icons/Chevron';
import { isApplePlatform, KeyboardShortcut } from '../KeyboardShortcut';
import { MediaCard } from '../MediaCard';

// Prism "Playlist / Clip row" (Figma 26211:67692): Default, Hovered and Playing. The whole row plays
// the clip; the checkbox, commenters and More menu sit above that and keep their own actions.
// Where the playlist can be reordered, the row drags to a new place (a handle replaces its number on
// hover), and the More menu and Alt+↑/↓ move it without a pointer. A double-click opens the clip in
// the panel; Open clip in the More menu does the same from a keyboard or touch.
// Memoized: its props are plain values and handlers that keep their identity, so a change to one row
// (a tick, the drop line) doesn't re-render the others.

const openItem = { key: 'open', icon: <ExpandAltOutlined />, label: 'Open clip' };

// Only called for the More menu, which renders in the browser.
function moveItems(canMove, first, last) {
  const alt = isApplePlatform() ? '⌥' : 'Alt';
  return [
    { key: 'move:top', icon: <VerticalAlignTopOutlined />, label: 'Move to top', disabled: !canMove || first },
    { key: 'move:up', icon: <ArrowUpOutlined />, label: 'Move up', extra: <KeyboardShortcut keys={[alt, '↑']} />, disabled: !canMove || first },
    { key: 'move:down', icon: <ArrowDownOutlined />, label: 'Move down', extra: <KeyboardShortcut keys={[alt, '↓']} />, disabled: !canMove || last },
    { type: 'divider' },
  ];
}

/**
 * @typedef {object} RowDrag Drag and drop handlers, shared by every row.
 * @property {(e: DragEvent, clip: import('./PlaylistPanel').Clip) => void} start
 * @property {(e: DragEvent, clip: import('./PlaylistPanel').Clip) => void} over
 * @property {(e: DragEvent, index: number) => void} drop
 * @property {() => void} end
 */

/**
 * @param {object} props
 * @param {import('./PlaylistPanel').Clip} props.clip
 * @param {number} props.index Place in the list as shown.
 * @param {number} [props.position] 1-based place in the playlist.
 * @param {boolean} props.playing
 * @param {boolean} props.selected
 * @param {(clip: import('./PlaylistPanel').Clip, checked: boolean, shiftKey: boolean) => void} props.onToggle
 * @param {(clip: import('./PlaylistPanel').Clip) => void} props.onPlay
 * @param {import('antd').MenuProps['items']} props.menuItems
 * @param {(key: string, clip: import('./PlaylistPanel').Clip) => void} props.onMenuAction
 * @param {(clip: import('./PlaylistPanel').Clip) => void} props.onOpen
 * @param {boolean} props.reorderable The playlist can be reordered: the More menu has the move items.
 * @param {boolean} props.canMove False while sorted or searched: the move items show, disabled.
 * @param {boolean} props.first
 * @param {boolean} props.last
 * @param {(clip: import('./PlaylistPanel').Clip, index: number, where: 'top' | 'up' | 'down', via: 'menu' | 'keys') => void} props.onMove
 * @param {RowDrag} props.drag
 * @param {boolean} props.dragging
 * @param {'before' | 'after'} [props.dropSide] Where the dragged row would land.
 * @param {boolean} [props.leaving] On its way out of the list: shown, but can't be reached.
 */
export const ClipRow = memo(function ClipRow({
  clip,
  index,
  position,
  playing,
  selected,
  onToggle,
  onPlay,
  menuItems,
  onMenuAction,
  onOpen,
  reorderable,
  canMove,
  first,
  last,
  onMove,
  drag,
  dragging,
  dropSide,
  leaving,
}) {
  const commenters = clip.commenters ?? [];
  const draggable = reorderable && canMove && !leaving;

  const onMenuClick = ({ key }) => {
    if (key === 'open') onOpen(clip);
    else if (key.startsWith('move:')) onMove(clip, index, key.slice(5), 'menu');
    else onMenuAction(key, clip);
  };

  // Alt+↑/↓ moves the clip the focus is in, and focus goes with it.
  const onKeyDown = (e) => {
    if (!reorderable || !canMove || !e.altKey || e.ctrlKey || e.metaKey) return;
    const where = { ArrowUp: 'up', ArrowDown: 'down' }[e.key];
    if (!where || (where === 'up' && first) || (where === 'down' && last)) return;
    e.preventDefault();
    onMove(clip, index, where, 'keys');
  };

  return (
    <MediaCard
      as="li"
      className="playlist-clip"
      title={clip.title}
      thumbnail={clip.thumbnail}
      duration={clip.duration}
      details={[clip.match, clip.time]}
      index={position}
      playing={playing}
      selected={selected}
      onSelectedChange={(checked, shiftKey) => onToggle(clip, checked, shiftKey)}
      draggable={draggable}
      people={commenters}
      peopleLabel={`Comments from ${commenters.map((c) => c.name).join(', ')}`}
      // Our chevron on any submenu the app adds, not antd's.
      menu={{ expandIcon: submenuArrow, items: [openItem, ...(reorderable ? moveItems(canMove, first, last) : []), ...menuItems], onClick: onMenuClick }}
      // The title plays the clip, and a click anywhere on the row lands on it. A double-click opens it:
      // its second click isn't another play from the start.
      onClick={(e) => {
        if (e.detail < 2) onPlay(clip);
      }}
      data-clip-id={clip.id}
      data-dragging={dragging || undefined}
      data-drop={dropSide}
      data-leaving={leaving || undefined}
      inert={leaving || undefined}
      aria-hidden={leaving || undefined}
      onKeyDown={onKeyDown}
      // Not from the checkbox, commenters or More: they have their own clicks.
      onDoubleClick={(e) => {
        if (!e.target.closest('.media-card-raised')) onOpen(clip);
      }}
      {...(draggable && {
        onDragStart: (e) => drag.start(e, clip),
        onDragOver: (e) => drag.over(e, clip),
        onDrop: (e) => drag.drop(e, index),
        onDragEnd: drag.end,
      })}
    />
  );
});
