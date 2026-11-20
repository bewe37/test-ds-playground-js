'use client';

import { useCallback, useMemo, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, DatePicker, message, Modal } from 'antd';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { InfiniteTable, useInfiniteRows } from '../components/InfiniteTable';
import { fetchMatches, matchColumns, matchHref, matches as seed } from './matches';

// The Matches page's content, for the app and Storybook: search, a date range and Create match above
// a table that loads more as it's scrolled. A row opens the match; its More menu opens, shares (copies
// a link), duplicates (the copy goes to the top) or deletes it after asking. Kept in this page for now.

/** A copy of a match, at the top of the list. */
const copyOf = (match) => ({ ...match, id: `${match.id}-${Date.now()}`, name: `${match.name} (copy)` });

/** @param {{ onAction?: (key: string, match: object) => void }} props Told of each More menu choice, after it's handled. */
export function MatchesTable({ onAction }) {
  const router = useRouter();
  const [modal, modalHolder] = Modal.useModal();
  const [toast, toastHolder] = message.useMessage();
  const [all, setAll] = useState(seed);
  const [query, setQuery] = useState('');
  const [range, setRange] = useState(null);
  // A duplicate starts the list over (from the top, where the copy is); a search or range does too.
  const [version, setVersion] = useState(0);
  const fetchPage = useCallback((offset) => fetchMatches(all, query, range, offset), [all, query, range]);
  const rangeKey = range ? range.map((d) => d.format('YYYY-MM-DD')).join('/') : '';
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, `${query}\u0000${rangeKey}\u0000${version}`);

  // The loaded rows as they are now: gone once deleted.
  const current = useMemo(() => {
    const byId = new Map(all.map((m) => [m.id, m]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  const columns = useMemo(() => {
    const act = (key, match) => {
      if (key === 'open') router.push(matchHref(match));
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
        modal.confirm({
          title: `Delete ${match.name}?`,
          content: 'Its streams, tags and clips are deleted with it. This can’t be undone.',
          okText: 'Delete',
          okButtonProps: { danger: true },
          onOk: () => {
            setAll((list) => list.filter((m) => m.id !== match.id));
            toast.success(`${match.name} deleted`);
          },
        });
      }
      onAction?.(key, match);
    };
    return matchColumns(all, act);
  }, [all, modal, onAction, router, toast]);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search matches', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <Button type="primary" icon={<PlusOutlined />}>
            Create match
          </Button>
        }
      >
        <DatePicker.RangePicker
          aria-label="Played between"
          placeholder={['Start date', 'End date']}
          value={range}
          onChange={(dates) => setRange(dates?.[0] && dates?.[1] ? dates : null)}
          allowClear
        />
      </PageToolbar>
      <InfiniteTable
        bordered
        rowKey="id"
        columns={columns}
        dataSource={current}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRow={(record) => ({ onClick: () => router.push(matchHref(record)), style: { cursor: 'pointer' } })}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}
