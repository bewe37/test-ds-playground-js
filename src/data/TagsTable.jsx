'use client';

import { useCallback, useMemo, useState } from 'react';
import { DeleteOutlined, EditOutlined, MoreOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Input, message, Modal, theme as antdTheme } from 'antd';
import { OverflowMenu } from '../components/OverflowMenu';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { CellMeta, DataTable, useInfiniteRows } from '../components/DataTable';
import { Tooltip } from '../components/Tooltip';
import { TruncatedText } from '../components/TruncatedText';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { notifyNextPage, useNotice } from './datasetsStore';
import { fetchTagTypes, tagStore, tagTypeHref, tagTypeRows, useTags } from './tags';

// The Tags page's content, for the app and Storybook: search and Create tag type above the tag types,
// each with its name, how many tags it has, and its plural. Create tag type asks for its names, then opens
// its Settings, for the details its tags keep: tag types are managed here (a dataset's Settings links here). A row (or its name) opens the tag type's
// page, its tags. A row is edited in place from its More menu (its names become fields, with Cancel and
// Save), or deleted, after asking if it has tags.

const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** @param {{ onAction?: (key: string, tagType: object) => void }} props Told of each More menu choice, after it's handled. */
export function TagsTable({ onAction }) {
  const { token } = antdTheme.useToken();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  // A tag type deleted from its own page says so here.
  useNotice(toast);
  const router = useRouter();
  const store = useTags();
  const all = useMemo(() => tagTypeRows(store), [store]);
  const [query, setQuery] = useState('');
  const fetchPage = useCallback((offset) => fetchTagTypes(all, query, offset), [all, query]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, query);
  // The row being edited, and its names as typed so far.
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);

  // The loaded rows as they are now: renamed, or gone once deleted.
  const current = useMemo(() => {
    const byId = new Map(all.map((t) => [t.id, t]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  const columns = useMemo(() => {
    const save = () => {
      const name = editing.name.trim();
      if (!name) return;
      tagStore.renameType(editing.id, { name, plural: editing.plural.trim() || `${name}s` });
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
          tagStore.removeType(tagType.id);
          toast.success(`${tagType.name} deleted`);
        };
        if (!tagType.tags) remove();
        else
          confirm({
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
            <>
              {/* A link to the tag type's page (the whole row opens it too; the link is for the keyboard and new tabs). */}
              <Link href={tagTypeHref(record.id)} className="table-link" onClick={(e) => e.stopPropagation()}>
                <TruncatedText>{name}</TruncatedText>
              </Link>
              {/* On narrow screens, the hidden Tags column's count goes under it. */}
              <CellMeta parts={[plural(record.tags, 'tag', 'tags')]} />
            </>
          ),
      },
      // How many there are, in a column of its own width, lined up on their first digit.
      {
        title: 'Tags',
        dataIndex: 'tags',
        width: 120,
        responsive: ['md'],
        render: (tags) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{tags}</span>,
      },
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
        // Its clicks (and its menu's, which bubble through React's portal) stay out of the row's own click.
        onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
        render: (_, record) =>
          !isEditing(record) && (
            <OverflowMenu
              title={record.name}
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
              <Tooltip title="More actions">
                <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
              </Tooltip>
            </OverflowMenu>
          ),
      },
    ];
  }, [editing, confirm, onAction, toast, token.marginXS]);

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search tags', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            Create tag type
          </Button>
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
        // A row opens its tag type, unless it's being renamed.
        onRow={(record) => ({
          onClick: () => editing?.id !== record.id && router.push(tagTypeHref(record.id)),
          style: { cursor: editing?.id === record.id ? undefined : 'pointer' },
        })}
      />
      <CreateTagTypeDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={(names) => {
          // Straight to its Settings, to say what its tags keep; the message waits there.
          const created = tagStore.addType(names);
          notifyNextPage(`${created.plural} created`);
          router.push(`${tagTypeHref(created.id)}?tab=settings`);
        }}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}

/** A plural to start from: "Venue" → "Venues", "Country" → "Countries", "Coach" → "Coaches". */
const pluralOf = (one) => {
  const word = one.trim();
  if (!word) return '';
  if (/[^aeiou]y$/i.test(word)) return `${word.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh)$/i.test(word)) return `${word}es`;
  return `${word}s`;
};

/**
 * Create a tag type: what one of its tags is called, and many. The plural follows the name until it's
 * typed in itself. Create tag type waits for both; Enter creates it.
 * @param {{ open: boolean, onClose: () => void, onCreate: (names: { name: string, plural: string }) => void }} props
 */
function CreateTagTypeDialog({ open, onClose, onCreate }) {
  const { token } = antdTheme.useToken();
  const [name, setName] = useState('');
  // Null while it follows the name.
  const [typedPlural, setTypedPlural] = useState(null);
  const pluralName = typedPlural ?? pluralOf(name);
  const ready = Boolean(name.trim() && pluralName.trim());
  const create = () => {
    if (ready) onCreate({ name: name.trim(), plural: pluralName.trim() });
  };
  const field = { flex: 1, display: 'flex', flexDirection: 'column', gap: token.marginXS };
  return (
    <Modal
      open={open}
      title="Create a tag type"
      okText="Create tag type"
      okButtonProps={{ disabled: !ready }}
      onOk={create}
      onCancel={onClose}
      afterOpenChange={(visible) => {
        if (!visible) {
          setName('');
          setTypedPlural(null);
        }
      }}
      centered
      width={520}
      mask={{ blur: true }}
      destroyOnHidden
    >
      <p style={{ margin: `0 0 ${token.margin}px`, color: token.colorTextSecondary }}>
        The kind of thing tagged on a match, like players or venues. You’ll say what each one keeps next.
      </p>
      <div style={{ display: 'flex', gap: token.margin }}>
        <label style={field}>
          Name
          <Input autoFocus placeholder="Venue" value={name} onChange={(e) => setName(e.target.value)} onPressEnter={create} />
        </label>
        <label style={field}>
          Plural name
          <Input placeholder="Venues" value={pluralName} onChange={(e) => setTypedPlural(e.target.value)} onPressEnter={create} />
        </label>
      </div>
    </Modal>
  );
}
