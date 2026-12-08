'use client';

import { useCallback, useMemo, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, message } from 'antd';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { InfiniteTable, useInfiniteRows } from '../components/InfiniteTable';
import { datasetColumns, datasetHref, fetchDatasets } from './datasets';
import { datasetStore, notifyNextPage, useDatasets, useNotice } from './datasetsStore';

// The Datasets page's content (Code-V1 166:19176), for the app and Storybook: search and Add New
// Dataset above the table, which loads more datasets as it's scrolled. A new search starts it over.
// A row (or its name) opens the dataset's Settings; its More menu opens them too, duplicates it
// (opening the copy), or deletes it after asking.

/** @param {{ onAction?: (key: string, dataset: object) => void }} props Told of each More menu choice, after it's handled. */
export function DatasetsTable({ onAction }) {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const [query, setQuery] = useState('');
  const fetchPage = useCallback((offset) => fetchDatasets(query, offset), [query]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, query);

  // The loaded rows as they are now: renamed or edited in Settings since, or gone if deleted.
  const all = useDatasets();
  const current = useMemo(() => {
    const byId = new Map(all.map((d) => [d.id, d]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  const columns = useMemo(() => {
    const act = (key, dataset) => {
      if (key === 'settings') router.push(datasetHref(dataset));
      if (key === 'duplicate') {
        const copy = datasetStore.duplicate(dataset.id);
        notifyNextPage(`Duplicated as ${copy.name}`);
        router.push(datasetHref(copy));
      }
      if (key === 'delete') {
        confirm({
          title: `Delete ${dataset.name}?`,
          content: 'Its tag types, session structure and settings are deleted with it. This can’t be undone.',
          okText: 'Delete',
          okButtonProps: { danger: true },
          onOk: () => {
            datasetStore.remove(dataset.id);
            toast.success(`${dataset.name} deleted`);
          },
        });
      }
      onAction?.(key, dataset);
    };
    return datasetColumns(act);
  }, [confirm, onAction, router, toast]);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => router.push('/datasets/new')}>
            Add New Dataset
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
        onRow={(record) => ({ onClick: () => router.push(datasetHref(record)), style: { cursor: 'pointer' } })}
        locale={{
          // None at all: an index drawer with its dividers and no cards, and the way to add the first.
          // A search that finds none is a different absence, so it says only that.
          emptyText: query.trim() ? (
            <p style={{ margin: 0, paddingBlock: 24 }}>No datasets match “{query.trim()}”</p>
          ) : (
            <EmptyState
              figure="drawer"
              title="No datasets yet"
              description="A dataset sets up how a sport is coded: its tag types, what a session holds, and how coders work."
              action={
                <Button icon={<PlusOutlined />} onClick={() => router.push('/datasets/new')}>
                  Add New Dataset
                </Button>
              }
            />
          ),
        }}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}
