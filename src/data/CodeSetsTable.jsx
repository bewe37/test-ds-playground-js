'use client';

import { useCallback, useMemo, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Input, message, Modal, theme as antdTheme } from 'antd';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { InfiniteTable, useInfiniteRows } from '../components/InfiniteTable';
import { useRouter } from 'next/navigation';
import { notifyNextPage, useNotice } from './datasetsStore';
import { codeSetColumns, codeSetHref, codesLabel, codeSetStore, fetchCodeSets, searchCodeSets, useCodeSets } from './codeSets';
import './codeSets.css';

// The Code sets page's content (Code-V1 "Code Sets", v2): search and Create code set on one line above
// the table, which loads more as it's scrolled; a new search starts it over. Create code set asks for a
// name (and what it's for) in a dialog. A row's More menu shares a link to it, duplicates it, or deletes
// it, asking first when it still has codes. A row (or its name) opens the code set. A new code set opens
// straight away, to add its codes; a duplicate lands at the top of the list, lit for a moment so it's easy to find.

export function CodeSetsTable() {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  // A message from the page before (a code set deleted from its own page).
  useNotice(toast);
  const [query, setQuery] = useState('');
  const fetchPage = useCallback((offset) => fetchCodeSets(query, offset), [query]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, query);
  const [creating, setCreating] = useState(false);
  // Made here (created or duplicated) since the list loaded: shown first, the newest lit.
  const [made, setMade] = useState(/** @type {string[]} */ ([]));
  const [lit, setLit] = useState(/** @type {string | null} */ (null));

  // The loaded rows as they are now (gone if deleted), after what's been made here that matches the search.
  const all = useCodeSets();
  const current = useMemo(() => {
    const byId = new Map(all.map((c) => [c.id, c]));
    const matches = new Set(searchCodeSets(query).map((c) => c.id));
    const fresh = made
      .filter((id) => matches.has(id))
      .map((id) => byId.get(id))
      .filter(Boolean);
    return [
      ...fresh,
      ...rows
        .filter((row) => !made.includes(row.id))
        .map((row) => byId.get(row.id))
        .filter(Boolean),
    ];
  }, [all, made, query, rows]);

  const land = (codeSet) => {
    setMade((ids) => [codeSet.id, ...ids]);
    setLit(codeSet.id);
  };

  const columns = useMemo(
    () =>
      codeSetColumns((key, codeSet) => {
        if (key === 'share') {
          navigator.clipboard
            ?.writeText(`${window.location.origin}${codeSetHref(codeSet)}`)
            .then(() => toast.success(`Link to ${codeSet.name} copied`))
            .catch(() => {});
        }
        if (key === 'duplicate') {
          const copy = codeSetStore.duplicate(codeSet.id);
          land(copy);
          toast.success(`Duplicated as ${copy.name}`);
        }
        if (key === 'delete') {
          const remove = () => {
            codeSetStore.remove(codeSet.id);
            toast.success(`${codeSet.name} deleted`);
          };
          // An empty set goes straight away; one with codes takes them with it, so ask.
          if (!codeSet.codes.length) return remove();
          confirm({
            title: `Delete ${codeSet.name}?`,
            content: `Its ${codesLabel(codeSet.codes.length)} ${codeSet.codes.length === 1 ? 'is' : 'are'} deleted with it. This can’t be undone.`,
            okText: 'Delete',
            okButtonProps: { danger: true },
            onOk: remove,
          });
        }
      }),
    [confirm, toast],
  );

  return (
    <>
      <PageToolbar
        search={{ placeholder: 'Search code sets', value: query, onChange: (e) => setQuery(e.target.value) }}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            Create code set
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
        rowClassName={(record) => (record.id === lit ? 'code-set-row-new' : '')}
        onRow={(record) => ({ onClick: () => router.push(codeSetHref(record)), style: { cursor: 'pointer' } })}
      />
      <CreateCodeSetDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreate={(values) => {
          // Straight into it, to add its codes; the message waits there.
          const created = codeSetStore.add(values);
          notifyNextPage(`${created.name} created`);
          router.push(codeSetHref(created));
        }}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}

/**
 * Create a code set (Code-V1 "Create a code set", v2): its name, and what it's for. Create code set
 * waits for a name; Enter in the name creates it.
 * @param {{ open: boolean, onClose: () => void, onCreate: (values: { name: string, description: string }) => void }} props
 */
function CreateCodeSetDialog({ open, onClose, onCreate }) {
  const { token } = antdTheme.useToken();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const create = () => {
    if (!name.trim()) return;
    onCreate({ name: name.trim(), description: description.trim() });
  };
  return (
    <Modal
      open={open}
      title="Create a code set"
      okText="Create code set"
      okButtonProps={{ disabled: !name.trim() }}
      onOk={create}
      onCancel={onClose}
      afterOpenChange={(visible) => {
        if (!visible) {
          setName('');
          setDescription('');
        }
      }}
      centered
      width={520}
      mask={{ blur: true }}
      destroyOnHidden
    >
      <p style={{ margin: `0 0 ${token.margin}px`, color: token.colorTextSecondary }}>Group the actions you want available together on a coding screen.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: token.margin }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: token.marginXS }}>
          Code set name
          <Input autoFocus placeholder="Basketball events" value={name} onChange={(e) => setName(e.target.value)} onPressEnter={create} />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: token.marginXS }}>
          <span>
            Description <span style={{ color: token.colorTextSecondary, fontSize: token.fontSizeSM, fontWeight: 400 }}>Optional</span>
          </span>
          <Input.TextArea
            placeholder="What it’s for"
            autoSize={{ minRows: 2, maxRows: 5 }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
      </div>
    </Modal>
  );
}
