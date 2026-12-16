'use client';

import { useCallback, useMemo, useState } from 'react';
import { CheckOutlined, FilterOutlined, PlusOutlined } from '@ant-design/icons';
import { Badge, Button, message, theme as antdTheme } from 'antd';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { DataTable, useInfiniteRows } from '../components/DataTable';
import { Dropdown } from '../components/Dropdown';
import { Tooltip } from '../components/Tooltip';
import { useMediaQuery } from '../components/useMediaQuery';
import { datasetColumns, datasetHref, datasetTypes, fetchDatasets } from './datasets';
import { datasetStore, notifyNextPage, useDatasets, useNotice } from './datasetsStore';

// The Datasets page's content (Code-V1 166:19176), for the app and Storybook: search and Add New
// Dataset above the table, which loads more datasets as it's scrolled. A new search starts it over.
// A row (or its name) opens the dataset's Settings; its More menu opens them too, duplicates it
// (opening the copy), or deletes it after asking. The Type header filters by type, with checkboxes; on a
// phone, where that header's hidden, a Filter button beside Add does it in a sheet, one type at a time
// (a dot on it while one's picked). Either way the server filters, across every dataset, and the list
// starts over.

/** @param {{ onAction?: (key: string, dataset: object) => void }} props Told of each More menu choice, after it's handled. */
export function DatasetsTable({ onAction }) {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const { token } = antdTheme.useToken();
  // The phone layout's breakpoint, where the Type column goes (as Dropdown's sheet).
  const narrow = useMediaQuery(`(max-width: ${token.screenSMMax}px)`);
  const [query, setQuery] = useState('');
  // The types ticked; none shows every type.
  const [types, setTypes] = useState(/** @type {string[]} */ ([]));
  const fetchPage = useCallback((offset) => fetchDatasets(query, offset, { types }), [query, types]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, `${query}\u0000${types.join('\u0001')}`);

  // The loaded rows as they are now: renamed or edited in Settings since, or gone if deleted.
  const all = useDatasets();
  const typeOptions = useMemo(() => datasetTypes(all), [all]);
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
    return datasetColumns(act, { types, typeOptions });
  }, [confirm, onAction, router, toast, types, typeOptions]);

  const typeLabel = types.length ? types.join(', ') : 'All types';
  // A tick on the choice in force; the rest keep its room, so their words line up.
  const tick = (on) => (on ? <CheckOutlined /> : <span style={{ display: 'inline-block', width: token.fontSize }} />);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <>
            {narrow && (
              <Dropdown placement="bottomRight"
                title="Type"
                menu={{
                  items: [
                    { key: '', label: 'All types', icon: tick(!types.length) },
                    { type: 'divider' },
                    ...typeOptions.map((type) => ({ key: type, label: type, icon: tick(types.includes(type)) })),
                  ],
                  onClick: ({ key }) => setTypes(key ? [key] : []),
                }}
              >
                <Tooltip title="Filter by type">
                  <Badge dot={types.length > 0} offset={[-4, 4]} color={token.colorText}>
                    <Button icon={<FilterOutlined />} aria-label={`Filter by type: ${typeLabel}`} />
                  </Badge>
                </Tooltip>
              </Dropdown>
            )}
            <Button type="primary" icon={<PlusOutlined />} onClick={() => router.push('/datasets/new')}>
              Add New Dataset
            </Button>
          </>
        }
      />
      <DataTable
        bordered
        rowKey="id"
        columns={columns}
        dataSource={current}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        onRow={(record) => ({ onClick: () => router.push(datasetHref(record)), style: { cursor: 'pointer' } })}
        // The Type header's filter, applied by the server across every dataset, not just those loaded.
        onChange={(_, filters) => setTypes(filters.type ?? [])}
        locale={{
          // None at all: an index drawer with its dividers and no cards, and the way to add the first.
          // A search that finds none is a different absence, so it says only that.
          emptyText: query.trim() ? (
            <p style={{ margin: 0, paddingBlock: 24 }}>
              No {types.length ? `${typeLabel} ` : ''}datasets match “{query.trim()}”
            </p>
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
