'use client';

import Link from 'next/link';
import { Empty, theme as antdTheme } from 'antd';
import { LoadMoreMarker } from '../components/DataTable';
import { CollectionCard } from '../components/CollectionCard';
import { byMonth, playlistHref, playlistMenuItems, playlistMeta } from './playlists';

const CLIPS = { one: 'clip', other: 'clips' };

// The Playlists thumbnail view (Code-V1 615:27424): the playlists as cards, under a heading for each
// month they were last edited in, most recent first. Like the table, it loads more as it's scrolled.
// Cards fill the width in columns at least 240px wide: five on a wide screen, one on a phone.

/**
 * @param {{
 *   playlists: import('./playlists').Playlist[],
 *   loading: boolean,
 *   hasMore: boolean,
 *   onLoadMore: () => void,
 *   onAction: (key: string, playlist: import('./playlists').Playlist) => void,
 * }} props
 */
export function PlaylistsGrid({ playlists, loading, hasMore, onLoadMore, onAction }) {
  const { token } = antdTheme.useToken();

  if (!hasMore && !playlists.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No playlists" />;

  return (
    <div>
      {/* 24px under the search (the shell's 16px gap and 8px more): the first month's heading starts a
          section, so it stands further off the toolbar than a table's header row does. */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: token.marginXL, marginTop: token.marginLG - token.margin }}>
        {byMonth(playlists).map((month) => (
          <section key={month.key} aria-labelledby={`playlists-${month.key}`} style={{ display: 'flex', flexDirection: 'column', gap: token.marginSM }}>
            <h2
              id={`playlists-${month.key}`}
              style={{ margin: 0, color: token.colorText, fontSize: token.fontSize, lineHeight: token.lineHeight, fontWeight: token.fontWeightNormal }}
            >
              {month.label}
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))',
                gap: `${token.marginLG}px ${token.margin}px`,
              }}
            >
              {month.playlists.map((playlist) => (
                <CollectionCard
                  key={playlist.id}
                  name={playlist.name}
                  href={playlistHref(playlist)}
                  linkAs={Link}
                  count={playlist.clips}
                  noun={CLIPS}
                  thumbnail={playlist.thumbnail}
                  meta={playlistMeta(playlist)}
                  menu={{ items: playlistMenuItems(playlist), onClick: ({ key }) => onAction(key, playlist) }}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      <LoadMoreMarker hasMore={hasMore} loading={loading} onLoadMore={onLoadMore} />
    </div>
  );
}
