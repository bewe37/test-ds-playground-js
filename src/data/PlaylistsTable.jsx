'use client';

import { useCallback, useMemo, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { InfiniteTable, useInfiniteRows } from '../components/InfiniteTable';
import { fetchPlaylists, playlistColumns, playlistHref, playlists as seed } from './playlists';

// The Playlists page's content, for the app and Storybook: search and Create playlist above a table
// that loads more as it's scrolled. A row opens the playlist; its More menu opens, shares (copies a
// link), duplicates (the copy goes to the top) or deletes it after asking. Kept in this page for now.

/** A copy of a playlist, made now: yours, whoever shared the original. */
const copyOf = (playlist) => ({
  ...playlist,
  id: `${playlist.id}-${Date.now()}`,
  name: `${playlist.name} (copy)`,
  edited: new Date().toISOString(),
  sharedBy: undefined,
});

/** @param {{ onAction?: (key: string, playlist: object) => void }} props Told of each More menu choice, after it's handled. */
export function PlaylistsTable({ onAction }) {
  const router = useRouter();
  const [modal, modalHolder] = Modal.useModal();
  const [toast, toastHolder] = message.useMessage();
  const [all, setAll] = useState(seed);
  const [query, setQuery] = useState('');
  // A duplicate starts the list over (from the top, where the copy is); a search does too.
  const [version, setVersion] = useState(0);
  const fetchPage = useCallback((offset) => fetchPlaylists(all, query, offset), [all, query]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, `${query}\u0000${version}`);

  // The loaded rows as they are now: gone once deleted.
  const current = useMemo(() => {
    const byId = new Map(all.map((p) => [p.id, p]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  const columns = useMemo(() => {
    const act = (key, playlist) => {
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
        modal.confirm({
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
    };
    return playlistColumns(act);
  }, [modal, onAction, router, toast]);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search playlists', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <Button type="primary" icon={<PlusOutlined />}>
            Create playlist
          </Button>
        }
      />
      <InfiniteTable
        bordered
        rowKey="id"
        columns={columns}
        dataSource={current}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRow={(record) => ({ onClick: () => router.push(playlistHref(record)), style: { cursor: 'pointer' } })}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}
