'use client';

import { useCallback, useMemo, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Grid, message } from 'antd';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { InfiniteTable, useInfiniteRows } from '../components/InfiniteTable';
import { useNotice } from './datasetsStore';
import { fetchMatches, matchColumns, matchHref, matchSettingsHref, matchStore } from './matches';

// The Matches page's content, for the app and Storybook: search and Create match above a table that
// loads more as it's scrolled, filtered to a date range from the Date header and sorted by Round. A row opens the match; its More menu opens it, edits it (its Settings), shares (copies
// a link), duplicates (the copy goes to the top) or deletes it after asking. Kept in this page for now.

/** A copy of a match, at the top of the list. */
const copyOf = (match) => ({ ...match, id: `${match.id}-${Date.now()}`, name: `${match.name} (copy)` });

/** @param {{ onAction?: (key: string, match: object) => void }} props Told of each More menu choice, after it's handled. */
export function MatchesTable({ onAction }) {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  // Under md, Date is hidden, so its header no longer spans the actions column (which needs its own).
  // Wide until antd has measured (md is undefined at first, as on the server).
  const wide = Grid.useBreakpoint().md !== false;
  useNotice(toast);
  // Created ones (Create match) first, then the rest.
  const [all, setAll] = useState(matchStore.getAll);
  const [query, setQuery] = useState('');
  const [range, setRange] = useState(null);
  /** @type {[import('./matches').MatchSort, (sort: import('./matches').MatchSort) => void]} */
  const [sort, setSort] = useState(null);
  // A duplicate starts the list over (from the top, where the copy is); a search, range or sort does too.
  const [version, setVersion] = useState(0);
  const fetchPage = useCallback((offset) => fetchMatches(all, query, range, sort, offset), [all, query, range, sort]);
  const rangeKey = range ? range.map((d) => d.format('YYYY-MM-DD')).join('/') : '';
  const sortKey = sort ? `${sort.field}:${sort.order}` : '';
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, `${query}\u0000${rangeKey}\u0000${sortKey}\u0000${version}`);

  // The loaded rows as they are now: gone once deleted.
  const current = useMemo(() => {
    const byId = new Map(all.map((m) => [m.id, m]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  const columns = useMemo(() => {
    const act = (key, match) => {
      if (key === 'open') router.push(matchHref(match));
      if (key === 'edit') router.push(matchSettingsHref(match));
      if (key === 'share') {
        navigator.clipboard
          ?.writeText(new URL(matchHref(match), window.location.origin).href)
          .then(() => toast.success('Link to the match copied'))
          .catch(() => toast.error('Couldn’t copy the link'));
      }
      if (key === 'duplicate') {
        const copy = copyOf(match);
        setAll((list) => [copy, ...list]);
        setVersion((v) => v + 1);
        toast.success(`Duplicated as ${copy.name}`);
      }
      if (key === 'layout') toast.info('Stream layouts aren’t built yet');
      if (key === 'delete') {
        confirm({
          title: `Delete ${match.name}?`,
          content: 'Its streams, tags and clips are deleted with it. This can’t be undone.',
          okText: 'Delete',
          okButtonProps: { danger: true },
          onOk: () => {
            matchStore.remove(match.id);
            setAll((list) => list.filter((m) => m.id !== match.id));
            toast.success(`${match.name} deleted`);
          },
        });
      }
      onAction?.(key, match);
    };
    return matchColumns(all, act, { range, onRangeChange: setRange, sort, spanActions: wide });
  }, [all, confirm, onAction, range, router, sort, toast, wide]);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search matches', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => router.push('/matches/new')}>
            Create match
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
        onRow={(record) => ({ onClick: () => router.push(matchHref(record)), style: { cursor: 'pointer' } })}
        // Sorting goes to the server (fetchMatches), which starts the list over in the new order.
        onChange={(_, __, sorter) => {
          const s = Array.isArray(sorter) ? sorter[0] : sorter;
          setSort(s?.order && s.field === 'round' ? { field: 'round', order: s.order } : null);
        }}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}
