'use client';

import { memo, useId } from 'react';
import { ArrowDownOutlined, ArrowUpOutlined, ExpandAltOutlined, HolderOutlined, MoreOutlined, VerticalAlignTopOutlined } from '@ant-design/icons';
import { Avatar, Button, Checkbox, Dropdown, theme as antdTheme } from 'antd';
import { isApplePlatform, ShortcutLabel } from '../ShortcutLabel';
import { PlayingIcon } from './icons';
import { avatarColor } from './labels';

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
    { key: 'move:up', icon: <ArrowUpOutlined />, label: 'Move up', extra: <ShortcutLabel keys={[alt, '↑']} />, disabled: !canMove || first },
    { key: 'move:down', icon: <ArrowDownOutlined />, label: 'Move down', extra: <ShortcutLabel keys={[alt, '↓']} />, disabled: !canMove || last },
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
  const { token } = antdTheme.useToken();
  const detailsId = useId();
  const commenters = clip.commenters ?? [];
  const meta = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM, fontWeight: token.fontWeightLight };
  // Text SM's 12/20 pair. With 12px alone, avatars keep the body ratio (18.86px), and the fractional
  // line box lifts the initials about 1px off centre.
  const initials = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM };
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
    <li
      className="playlist-clip"
      data-clip-id={clip.id}
      data-dragging={dragging || undefined}
      data-drop={dropSide}
      data-leaving={leaving || undefined}
      inert={leaving || undefined}
      aria-hidden={leaving || undefined}
      aria-current={playing || undefined}
      onKeyDown={onKeyDown}
      // Not from the checkbox, commenters or More: they have their own clicks.
      onDoubleClick={(e) => {
        if (!e.target.closest('.playlist-clip-raised')) onOpen(clip);
      }}
      {...(draggable && {
        draggable: true,
        onDragStart: (e) => drag.start(e, clip),
        onDragOver: (e) => drag.over(e, clip),
        onDrop: (e) => drag.drop(e, index),
        onDragEnd: drag.end,
      })}
      style={{
        gap: token.marginSM,
        // The end padding puts the small More button's centre under the Sort select's arrow: the
        // select's padding plus half its arrow, less half the button (12 + 6 - 12 = 6).
        padding: `${token.paddingXS}px ${token.controlPaddingHorizontal + token.fontSizeIcon / 2 - token.controlHeightSM / 2}px ${token.paddingXS}px ${token.marginSM}px`,
      }}
    >
      <div className="playlist-clip-lead">
        <Checkbox
          className="playlist-clip-raised playlist-clip-check"
          aria-label={`Select ${clip.title}`}
          checked={selected}
          onChange={(e) => onToggle(clip, e.target.checked, e.nativeEvent.shiftKey)}
        />
        {playing ? (
          <PlayingIcon className="playlist-clip-mark playlist-clip-playing" />
        ) : (
          <span className="playlist-clip-mark playlist-clip-index" aria-hidden style={meta}>
            {position}
          </span>
        )}
        {/* Only for the pointer: keyboard and touch move clips from the More menu. */}
        {draggable && <HolderOutlined className="playlist-clip-grip playlist-clip-raised" aria-hidden />}
      </div>

      <div className="playlist-clip-thumbnail">
        {/* draggable={false}: dragging the row carries the row, not a copy of its image. */}
        {clip.thumbnail && <img src={clip.thumbnail} alt="" loading="lazy" decoding="async" draggable={false} />}
        {clip.duration && (
          <span className="playlist-clip-duration" aria-hidden style={{ ...meta, paddingInline: token.paddingXXS }}>
            {clip.duration}
          </span>
        )}
      </div>

      <div className="playlist-clip-info">
        {/* The row's main action. Its ::after covers the row, so a click anywhere plays the clip. */}
        <button
          type="button"
          className="playlist-clip-play"
          aria-describedby={detailsId}
          onClick={() => onPlay(clip)}
          style={{ fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal }}
        >
          {clip.title}
        </button>
        <span id={detailsId} className="playlist-clip-details" style={meta}>
          {clip.match && <span className="playlist-ellipsis">{clip.match}</span>}
          {clip.time && <span className="playlist-ellipsis">{clip.time}</span>}
          {clip.duration && <span className="playlist-sr-only">Duration {clip.duration}</span>}
          {playing && <span className="playlist-sr-only">Now playing</span>}
        </span>
      </div>

      {commenters.length > 0 && (
        <div className="playlist-clip-avatars playlist-clip-raised" role="img" aria-label={`Comments from ${commenters.map((c) => c.name).join(', ')}`}>
          {/* The "+N" avatar is solid (overlapping avatars don't show through) with body text, so it reads in both modes. */}
          <Avatar.Group size="small" max={{ count: 3, style: { ...initials, backgroundColor: token.colorBorder, color: token.colorText } }}>
            {commenters.map((person) => (
              <Avatar
                key={person.name}
                src={person.avatar}
                style={{
                  ...initials,
                  ...(person.avatar ? null : { backgroundColor: avatarColor(token, person.name), color: token.colorWhite }),
                }}
              >
                {person.name[0]}
              </Avatar>
            ))}
          </Avatar.Group>
        </div>
      )}

      <Dropdown
        trigger={['click']}
        placement="bottomRight"
        menu={{ items: [openItem, ...(reorderable ? moveItems(canMove, first, last) : []), ...menuItems], onClick: onMenuClick }}
      >
        <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${clip.title}`} className="playlist-clip-raised" />
      </Dropdown>
    </li>
  );
});
