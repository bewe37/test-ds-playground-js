'use client';

import { useCallback, useMemo, useState } from 'react';
import { DeleteOutlined, EditOutlined, MoreOutlined, SettingOutlined } from '@ant-design/icons';
import { Button, Dropdown, Flex, Input, message, Modal, theme as antdTheme } from 'antd';
import { PageToolbar } from '../components/AppShell';
import { InfiniteTable, useInfiniteRows } from '../components/InfiniteTable';
import { Tip } from '../components/Tip';
import { TruncatedText } from '../components/TruncatedText';
import { fetchTagTypes, tagTypes as seed } from './tags';

// The Tags page's content, for the app and Storybook: search and Manage tag types above the tag types,
// each with its name, how many tags it has, and its plural. A row is edited in place from its More
// menu (its names become fields, with Cancel and Save), or deleted, after asking if it has tags.

const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** @param {{ onAction?: (key: string, tagType: object) => void }} props Told of each More menu choice, after it's handled. */
export function TagsTable({ onAction }) {
  const { token } = antdTheme.useToken();
  const [modal, modalHolder] = Modal.useModal();
  const [toast, toastHolder] = message.useMessage();
  const [all, setAll] = useState(seed);
  const [query, setQuery] = useState('');
  const fetchPage = useCallback((offset) => fetchTagTypes(all, query, offset), [all, query]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, query);
  // The row being edited, and its names as typed so far.
  const [editing, setEditing] = useState(null);

  // The loaded rows as they are now: renamed, or gone once deleted.
  const current = useMemo(() => {
    const byId = new Map(all.map((t) => [t.id, t]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  const columns = useMemo(() => {
    const save = () => {
      const name = editing.name.trim();
      if (!name) return;
      const next = { name, plural: editing.plural.trim() || `${name}s` };
      setAll((list) => list.map((t) => (t.id === editing.id ? { ...t, ...next } : t)));
      setEditing(null);
    };
    const keys = (e) => {
      if (e.key === 'Enter') save();
      if (e.key === 'Escape') setEditing(null);
    };
    const act = (key, tagType) => {
      if (key === 'edit') setEditing({ id: tagType.id, name: tagType.name, plural: tagType.plural });
      if (key === 'delete') {
        const remove = () => {
          setAll((list) => list.filter((t) => t.id !== tagType.id));
          toast.success(`${tagType.name} deleted`);
        };
        if (!tagType.tags) remove();
        else
          modal.confirm({
            title: `Delete ${tagType.name}?`,
            content: `Its ${plural(tagType.tags, 'tag is', 'tags are')} deleted with it, and taken off every match and clip. This can’t be undone.`,
            okText: 'Delete',
            okButtonProps: { danger: true },
            onOk: remove,
          });
      }
      onAction?.(key, tagType);
    };
    const isEditing = (record) => editing?.id === record.id;

    return [
      {
        title: 'Name',
        dataIndex: 'name',
        ellipsis: { showTitle: false },
        render: (name, record) =>
          isEditing(record) ? (
            <Input
              autoFocus
              aria-label="Name"
              value={editing.name}
              status={editing.name.trim() ? undefined : 'error'}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              onKeyDown={keys}
            />
          ) : (
            <TruncatedText>{name}</TruncatedText>
          ),
      },
      // How many there are, in a column of its own width, lined up on their first digit.
      { title: 'Tags', dataIndex: 'tags', width: 120, render: (tags) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{tags}</span> },
      {
        title: 'Plural name',
        dataIndex: 'plural',
        ellipsis: { showTitle: false },
        render: (pluralName, record) =>
          isEditing(record) ? (
            <Flex gap={token.marginXS}>
              <Input aria-label="Plural name" value={editing.plural} onChange={(e) => setEditing({ ...editing, plural: e.target.value })} onKeyDown={keys} />
              <Button onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="primary" disabled={!editing.name.trim()} onClick={save}>
                Save
              </Button>
            </Flex>
          ) : (
            <TruncatedText>{pluralName}</TruncatedText>
          ),
      },
      {
        key: 'actions',
        title: <span style={visuallyHidden}>Actions</span>,
        width: 56,
        align: 'center',
        // Joins the Plural name column: no divider between them (table.css).
        className: 'table-actions',
        onCell: () => ({ style: { paddingBlock: 0 } }),
        render: (_, record) =>
          !isEditing(record) && (
            <Dropdown
              trigger={['click']}
              placement="bottomRight"
              menu={{
                items: [
                  { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
                  { type: 'divider' },
                  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
                ],
                onClick: ({ key }) => act(key, record),
              }}
            >
              <Tip title="More actions">
                <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
              </Tip>
            </Dropdown>
          ),
      },
    ];
  }, [editing, modal, onAction, toast, token.marginXS]);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search tags', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={<Button icon={<SettingOutlined />}>Manage tag types</Button>}
      />
      <InfiniteTable bordered rowKey="id" columns={columns} dataSource={current} loading={loading} hasMore={hasMore} onLoadMore={loadMore} />
      {modalHolder}
      {toastHolder}
    </>
  );
}
