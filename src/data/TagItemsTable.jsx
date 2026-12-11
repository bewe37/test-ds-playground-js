'use client';

import { useCallback, useMemo, useState } from 'react';
import { DeleteOutlined, EditOutlined, MoreOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import { OverflowMenu } from '../components/OverflowMenu';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { CellMeta, DataTable, useInfiniteRows } from '../components/DataTable';
import { Tooltip } from '../components/Tooltip';
import { TruncatedText } from '../components/TruncatedText';
import { useNotice } from './datasetsStore';
import { deleteTag, TagFields } from './TagFields';
import { displayValue, fetchTags, tagHref, tagName, tagStore, useTags } from './tags';
import './codeSets.css';

// A tag type's page content (Figma: Tags · Players · v1): search and Add <type> on one line above its
// tags, which load more as they're scrolled. Name first (a link; the search finds by name, so no filter),
// then the details shown in the table, the ones that sort tags into kinds (a list, another tag, yes or
// no) with a filter in their header; then how many matches each is coded on, when it was last updated,
// and its More menu. A row opens the tag. Add asks for its properties in a dialog; the new tag lands at
// the top, lit for a moment. Deleting one that's been coded says how often, and asks first.

const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const widths = { list: 200, tag: 240, whole: 120, date: 160, yesno: 120 };
const menuItems = [
  { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
  { type: 'divider' },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

/** @param {{ typeId: string }} props */
export function TagItemsTable({ typeId }) {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  useNotice(toast);
  const store = useTags();
  const type = store.types.find((t) => t.id === typeId);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(/** @type {Record<string, any[] | null>} */ ({}));
  const fetchPage = useCallback((offset) => fetchTags(typeId, query, filters, offset), [typeId, query, filters]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, `${query}\u0000${JSON.stringify(filters)}`);
  const [adding, setAdding] = useState(false);
  // Added here since the list loaded: shown first, the newest lit.
  const [made, setMade] = useState(/** @type {string[]} */ ([]));
  const [lit, setLit] = useState(null);

  // The loaded rows as they are now (renamed, or gone once deleted), after the ones added here.
  const current = useMemo(() => {
    const byId = new Map(store.tags.map((t) => [t.id, t]));
    const fresh = made.map((id) => byId.get(id)).filter(Boolean);
    return [
      ...fresh,
      ...rows
        .filter((r) => !made.includes(r.id))
        .map((r) => byId.get(r.id))
        .filter(Boolean),
    ];
  }, [store.tags, made, rows]);

  const columns = useMemo(() => {
    if (!type) return [];
    const act = (key, tag) => {
      if (key === 'edit') router.push(tagHref(tag));
      if (key === 'delete')
        deleteTag(confirm, tag, () => {
          tagStore.remove(tag.id);
          toast.success(`${tagName(tag)} deleted`);
        });
    };
    const shown = type.details.slice(1).filter((d) => d.inTable && !d.perMatch);
    const kinds = (detail) => {
      if (detail.type === 'list') return detail.options.map((o) => ({ text: o, value: o }));
      if (detail.type === 'yesno')
        return [
          { text: 'Yes', value: true },
          { text: 'No', value: false },
        ];
      if (detail.type === 'tag')
        return store.tags
          .filter((t) => t.typeId === detail.tagType)
          .map((t) => ({ text: tagName(t), value: t.id }))
          .sort((a, b) => a.text.localeCompare(b.text));
      return undefined;
    };
    return [
      {
        title: 'Name',
        key: 'name',
        ellipsis: { showTitle: false },
        render: (_, tag) => (
          <>
            <Link href={tagHref(tag)} className="table-link" onClick={(e) => e.stopPropagation()}>
              <TruncatedText>{tagName(tag)}</TruncatedText>
            </Link>
            {/* On narrow screens, the hidden columns' values go under the name. */}
            <CellMeta parts={[...shown.map((d) => displayValue(d, tag.values[d.id], store.tags)).filter(Boolean), `${tag.matches} matches`]} />
          </>
        ),
      },
      ...shown.map((detail) => {
        const options = kinds(detail);
        const numeric = detail.type === 'whole';
        return {
          title: detail.name,
          key: detail.id,
          width: widths[detail.type],
          responsive: ['md'],
          ellipsis: { showTitle: false },
          // A filter only on the details that sort tags into kinds; the server applies it across them all.
          ...(options && { filters: options, filterSearch: detail.type === 'tag', filteredValue: filters[detail.id] ?? null }),
          render: (_, tag) => {
            const text = displayValue(detail, tag.values[detail.id], store.tags);
            return numeric ? <span style={{ fontVariantNumeric: 'tabular-nums' }}>{text}</span> : <TruncatedText>{text}</TruncatedText>;
          },
        };
      }),
      // How many matches it's coded on, lined up on their first digit.
      {
        title: 'Matches',
        key: 'matches',
        width: 120,
        responsive: ['md'],
        render: (_, tag) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{tag.matches}</span>,
      },
      { title: 'Last updated', key: 'updated', width: 160, responsive: ['md'], render: (_, tag) => dateFormat.format(new Date(tag.updated)) },
      {
        key: 'actions',
        title: <span style={visuallyHidden}>Actions</span>,
        width: 56,
        align: 'center',
        className: 'table-actions',
        // Its clicks (and its menu's, which bubble through React's portal) stay out of the row's own click.
        onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
        render: (_, tag) => (
          <OverflowMenu title={tag.name} placement="bottomRight" menu={{ items: menuItems, onClick: ({ key }) => act(key, tag) }}>
            <Tooltip title="More actions">
              <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${tagName(tag)}`} />
            </Tooltip>
          </OverflowMenu>
        ),
      },
    ];
  }, [type, store.tags, filters, confirm, router, toast]);

  if (!type) return null;
  const one = type.name.toLowerCase();

  return (
    <>
      <PageToolbar
        search={{ placeholder: `Search ${type.plural.toLowerCase()}`, value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setAdding(true)}>
            Add {one}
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
        onChange={(_, next) => setFilters(Object.fromEntries(Object.entries(next).filter(([, v]) => v?.length)))}
        rowClassName={(tag) => (tag.id === lit ? 'code-set-row-new' : '')}
        onRow={(tag) => ({ onClick: () => router.push(tagHref(tag)), style: { cursor: 'pointer' } })}
      />
      <AddTagDialog
        type={type}
        tags={store.tags}
        open={adding}
        onClose={() => setAdding(false)}
        onAdd={(values) => {
          const tag = tagStore.add(type.id, values);
          setMade((ids) => [tag.id, ...ids]);
          setLit(tag.id);
          setAdding(false);
          toast.success(`${tagName(tag)} added`);
        }}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}

/**
 * Add a tag: its properties, as its page has them. Add waits for a name; Enter in a text field adds it.
 * @param {{ type: import('./tags').TagType, tags: import('./tags').Tag[], open: boolean, onClose: () => void, onAdd: (values: object) => void }} props
 */
function AddTagDialog({ type, tags, open, onClose, onAdd }) {
  const [values, setValues] = useState({});
  const ready = Boolean(String(values.name ?? '').trim());
  const add = () => ready && onAdd({ ...values, name: values.name.trim() });
  return (
    <Modal
      open={open}
      title={`Add a ${type.name.toLowerCase()}`}
      okText={`Add ${type.name.toLowerCase()}`}
      okButtonProps={{ disabled: !ready }}
      onOk={add}
      onCancel={onClose}
      afterOpenChange={(visible) => !visible && setValues({})}
      centered
      width={560}
      mask={{ blur: true }}
      destroyOnHidden
    >
      <TagFields type={type} values={values} tags={tags} autoFocus onEnter={add} onChange={(part) => setValues((v) => ({ ...v, ...part }))} />
    </Modal>
  );
}
