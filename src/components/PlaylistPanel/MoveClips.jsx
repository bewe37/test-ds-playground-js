'use client';

import { useState } from 'react';
import { PlusOutlined, SearchOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Input, theme as antdTheme } from 'antd';
import { countLabel } from './labels';

// Prism "Playlist / Selection bar", State=Move (Figma 26295:2092): the playlists the checked clips
// can move to, a search over them, and a new playlist made from them. Each row is Prism's
// "Playlist / Playlist item" (Type=Playlist or Create; Default, Hover and Current).

/**
 * @typedef {object} PlaylistTarget
 * @property {string} id
 * @property {string} name
 * @property {number} [clipCount]
 * @property {boolean} [shared]
 * @property {boolean} [current] The playlist the clips are in now: listed, but can't be picked.
 */

function PlaylistItem({ icon, name, meta, create, disabled, onClick }) {
  const { token } = antdTheme.useToken();
  return (
    <button
      type="button"
      className="playlist-target"
      disabled={disabled}
      onClick={onClick}
      // Figma's 10px between tile and name, off the spacing scale.
      style={{ gap: 10, paddingInline: token.paddingXS, borderRadius: token.borderRadius }}
    >
      <span
        className="playlist-target-tile"
        aria-hidden
        style={{
          borderRadius: token.borderRadiusSM,
          fontSize: token.fontSizeSM,
          ...(create
            ? { boxShadow: `inset 0 0 0 ${token.lineWidth}px ${token.colorBorder}` }
            : { background: token.colorFillTertiary }),
        }}
      >
        {icon}
      </span>
      <span className="playlist-target-name">{name}</span>
      {meta && (
        <span className="playlist-target-meta" style={{ fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM }}>
          {meta}
        </span>
      )}
    </button>
  );
}

function playlistMeta(playlist) {
  if (playlist.current) return 'Current';
  return [playlist.clipCount !== undefined && countLabel(playlist.clipCount, 'clip'), playlist.shared && 'Shared'].filter(Boolean).join(' · ');
}

/**
 * @param {object} props
 * @param {number} props.count Clips being moved.
 * @param {PlaylistTarget[]} props.playlists
 * @param {(playlistId: string | null) => void} props.onMove `null` makes a new playlist from the clips.
 */
export function MoveClips({ count, playlists, onMove }) {
  const { token } = antdTheme.useToken();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const found = q ? playlists.filter((playlist) => playlist.name.toLowerCase().includes(q)) : playlists;

  // Enter in the search moves the clips to the first playlist it finds.
  const onSearchKeyDown = (e) => {
    const first = found.find((playlist) => !playlist.current);
    if (e.key !== 'Enter' || !q || !first) return;
    e.preventDefault();
    onMove(first.id);
  };

  return (
    <>
      <Input
        allowClear
        prefix={<SearchOutlined aria-hidden />}
        placeholder="Search playlists"
        aria-label="Search playlists"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onSearchKeyDown}
      />
      {found.length > 0 ? (
        <ul className="playlist-targets playlist-scroll" aria-label="Playlists">
          {found.map((playlist) => (
            <li key={playlist.id}>
              <PlaylistItem
                icon={<UnorderedListOutlined />}
                name={playlist.name}
                meta={playlistMeta(playlist)}
                disabled={playlist.current}
                onClick={() => onMove(playlist.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="playlist-targets-empty" style={{ color: token.colorTextSecondary, paddingInline: token.paddingXS }}>
          {q ? `No playlists match “${query.trim()}”` : 'No other playlists yet'}
        </p>
      )}
      <hr className="playlist-popover-divider" style={{ borderTopColor: token.colorSplit }} />
      <PlaylistItem
        create
        icon={<PlusOutlined />}
        name={count === 1 ? 'New playlist with this clip' : `New playlist with these ${count} clips`}
        onClick={() => onMove(null)}
      />
    </>
  );
}
