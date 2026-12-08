'use client';

import { useCallback, useMemo, useState } from 'react';
import { AppstoreOutlined, PlusOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Button, Input, message, Modal, Segmented, Select, theme as antdTheme } from 'antd';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { InfiniteTable, useInfiniteRows } from '../components/InfiniteTable';
import { fetchPlaylists, ownerOf, playlistColumns, playlistHref, playlists as seed } from './playlists';
import { PlaylistsGrid } from './PlaylistsGrid';
import { matches as allMatches } from './matches';

// The Playlists page's content, for the app and Storybook: search, the view switch (table or
// thumbnails) and Create playlist on one line, then the playlists, loading more as they're scrolled.
// Create playlist asks for a name and the match to clip from, then opens it, empty, in the workspace.
// The table's Owner header filters to yours or those shared with you; the thumbnails, with no header
// to show it, show everyone's. A row or a card opens the playlist; its More menu opens, shares (copies a
// link), duplicates (the copy goes to the top) or deletes it after asking. Kept in this page for now.

/** A copy of a playlist, made now: yours, whoever shared the original. */
const copyOf = (playlist) => ({
  ...playlist,
  id: `${playlist.id}-${Date.now()}`,
  name: `${playlist.name} (copy)`,
  edited: new Date().toISOString(),
  sharedBy: undefined,
});

/**
 * @param {{
 *   onAction?: (key: string, playlist: object) => void,
 *   defaultView?: 'table' | 'grid',
 * }} props `onAction` is told of each More menu choice, after it's handled.
 */
export function PlaylistsTable({ onAction, defaultView = 'table' }) {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  const [all, setAll] = useState(seed);
  const [query, setQuery] = useState('');
  // The Owner filter's ticks: 'mine', 'shared', both or neither.
  const [owners, setOwners] = useState([]);
  const [view, setView] = useState(defaultView);
  const [creating, setCreating] = useState(false);
  // The table's owner filter; kept while the thumbnails show everyone's, and back with the table.
  const shownOwner = view === 'table' ? ownerOf(owners) : 'everyone';
  // A duplicate starts the list over (from the top, where the copy is); a search or owner does too.
  const [version, setVersion] = useState(0);
  const fetchPage = useCallback((offset) => fetchPlaylists(all, query, shownOwner, offset), [all, query, shownOwner]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, `${query}\u0000${shownOwner}\u0000${version}`);

  // The loaded rows as they are now: gone once deleted.
  const current = useMemo(() => {
    const byId = new Map(all.map((p) => [p.id, p]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  const act = useCallback(
    (key, playlist) => {
      if (key === 'open') router.push(playlistHref(playlist));
      if (key === 'share') {
        navigator.clipboard
          ?.writeText(new URL(playlistHref(playlist), window.location.origin).href)
          .then(() => toast.success('Link to the playlist copied'))
          .catch(() => toast.error('Couldn’t copy the link'));
      }
      if (key === 'duplicate') {
        const copy = copyOf(playlist);
        setAll((list) => [copy, ...list]);
        setVersion((v) => v + 1);
        toast.success(`Duplicated as ${copy.name}`);
      }
      if (key === 'delete') {
        confirm({
          title: `Delete ${playlist.name}?`,
          content: playlist.clips
            ? `Its ${playlist.clips} ${playlist.clips === 1 ? 'clip goes' : 'clips go'} with it. This can’t be undone.`
            : 'This can’t be undone.',
          okText: 'Delete',
          okButtonProps: { danger: true },
          onOk: () => {
            setAll((list) => list.filter((p) => p.id !== playlist.id));
            toast.success(`${playlist.name} deleted`);
          },
        });
      }
      onAction?.(key, playlist);
    },
    [confirm, onAction, router, toast],
  );
  const columns = useMemo(() => playlistColumns(act, { owners }), [act, owners]);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search playlists', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={[
          <Segmented
            key="view"
            aria-label="View"
            value={view}
            onChange={setView}
            // Icon-only: the icons' labels name each option for screen readers, as the Theme switch's do.
            options={[
              { value: 'table', icon: <UnorderedListOutlined aria-label="Table" />, title: 'Table' },
              { value: 'grid', icon: <AppstoreOutlined aria-label="Thumbnails" />, title: 'Thumbnails' },
            ]}
          />,
          // Asks for its name and the match it's clipped from, then opens it, empty, on that match.
          <Button key="create" type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            Create playlist
          </Button>,
        ]}
      />
      {view === 'grid' ? (
        <PlaylistsGrid playlists={current} loading={loading} hasMore={hasMore} onLoadMore={loadMore} onAction={act} />
      ) : (
        <InfiniteTable
          bordered
          rowKey="id"
          columns={columns}
          dataSource={current}
          loading={loading}
          hasMore={hasMore}
          onLoadMore={loadMore}
          // The Owner header's filter, applied by the server across every playlist, not just those loaded.
          onChange={(_, filters) => setOwners(filters.sharedBy ?? [])}
          onRow={(record) => ({ onClick: () => router.push(playlistHref(record)), style: { cursor: 'pointer' } })}
        />
      )}
      <CreatePlaylistDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={({ name, matchId }) => router.push(`/playlist?new=1&name=${encodeURIComponent(name)}&match=${encodeURIComponent(matchId)}`)}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}

const matchDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

/**
 * Create a playlist: its name, and the match its clips come from, so it opens on that match's video
 * rather than on no video at all. Create playlist waits for both; Enter in the name creates it once a
 * match is picked.
 * @param {{ open: boolean, onClose: () => void, onCreate: (values: { name: string, matchId: string }) => void }} props
 */
function CreatePlaylistDialog({ open, onClose, onCreate }) {
  const { token } = antdTheme.useToken();
  const [name, setName] = useState('');
  const [matchId, setMatchId] = useState(/** @type {string | undefined} */ (undefined));
  const ready = Boolean(name.trim() && matchId);
  const create = () => ready && onCreate({ name: name.trim(), matchId });
  const field = { display: 'flex', flexDirection: 'column', gap: token.marginXS };
  return (
    <Modal
      open={open}
      title="Create a playlist"
      okText="Create playlist"
      okButtonProps={{ disabled: !ready }}
      onOk={create}
      onCancel={onClose}
      afterOpenChange={(visible) => {
        if (!visible) {
          setName('');
          setMatchId(undefined);
        }
      }}
      centered
      width={520}
      mask={{ blur: true }}
      destroyOnHidden
    >
      <p style={{ margin: `0 0 ${token.margin}px`, color: token.colorTextSecondary }}>Name it, and pick the match you’ll clip from.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: token.margin }}>
        <label style={field}>
          Playlist name
          <Input autoFocus placeholder="Defence review" value={name} onChange={(e) => setName(e.target.value)} onPressEnter={create} />
        </label>
        <label style={field}>
          Match
          <Select
            showSearch={{ optionFilterProp: 'label' }}
            placeholder="Choose a match"
            value={matchId}
            onChange={setMatchId}
            options={allMatches.map((m) => ({ value: m.id, label: m.name, date: matchDay.format(new Date(m.date)) }))}
            // Its name, with the day it was played after it, quieter.
            optionRender={(option) => (
              <span style={{ display: 'flex', justifyContent: 'space-between', gap: token.marginXS }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{option.label}</span>
                <span style={{ flexShrink: 0, color: token.colorTextSecondary }}>{option.data.date}</span>
              </span>
            )}
          />
        </label>
      </div>
    </Modal>
  );
}
