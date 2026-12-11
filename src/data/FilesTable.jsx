'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DownloadOutlined, EditOutlined, LoadingOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Input, message, Table } from 'antd';
import { useRouter } from 'next/navigation';
import { PageToolbar } from '../components/AppShell';
import { useConfirm } from '../components/ConfirmDialog';
import { DataTable, useInfiniteRows } from '../components/DataTable';
import { formatSize, saveWithBrowser } from '../components/PlaylistPanel/ExportToast';
import { countLabel } from '../components/PlaylistPanel/labels';
import { Tooltip } from '../components/Tooltip';
import { dayFormat, downloadable, fetchFiles, fileColumns, fileHref, fileStore, KEEP_DAYS, sizeOf, statusOf, useFiles } from './files';
import { playlistHref } from './playlists';
import './files.css';

// The Files page's content, for the app and Storybook: the search, then every export, loading more as
// it's scrolled. A row opens under itself to list its files, each to download on its own, with Download
// all and how long they're kept. Its More menu downloads them, copies a link to the row, opens the
// playlist, retries failed files, cancels an export still being made, or deletes it after asking.
// Exports carry on here after the playlist they came from is closed: their status counts up live.

/**
 * @param {{ openId?: string, onAction?: (key: string, x: import('./files').Export) => void }} props
 *   `openId`: the export to open and bring into view (from a link: /files?export=…).
 */
export function FilesTable({ openId, onAction }) {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();
  const all = useFiles();
  const [query, setQuery] = useState('');
  const [statuses, setStatuses] = useState([]);
  const [owners, setOwners] = useState([]);
  const [expanded, setExpanded] = useState(() => (openId ? [openId] : []));
  // A link followed while the page is open (a notification) opens its export too.
  const [linkedId, setLinkedId] = useState(openId);
  if (openId !== linkedId) {
    setLinkedId(openId);
    if (openId) setExpanded((keys) => (keys.includes(openId) ? keys : [...keys, openId]));
  }
  // A search or a filter starts the list over.
  const fetchPage = useCallback((offset) => fetchFiles(fileStore.getAll(), query, { statuses, owners }, offset), [query, statuses, owners]);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(fetchPage, `${query}\u0000${statuses}\u0000${owners}`);

  // The loaded rows as they are now: counting up while they export, gone once deleted.
  const current = useMemo(() => {
    const byId = new Map(all.map((x) => [x.id, x]));
    return rows.map((row) => byId.get(row.id)).filter(Boolean);
  }, [all, rows]);

  // Opened from a link: brought into view once it's loaded, or, if it's gone, said so. Once a link.
  const shown = useRef(null);
  useEffect(() => {
    if (!openId || shown.current === openId) return;
    if (!fileStore.get(openId)) {
      shown.current = openId;
      toast.info('That export has been deleted');
      return;
    }
    if (!current.some((x) => x.id === openId)) return;
    shown.current = openId;
    document.querySelector(`[data-row-key="${CSS.escape(openId)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [current, openId, toast]);

  const download = useCallback(
    (x, files = x.files.filter((f) => f.status === 'ready')) => {
      saveWithBrowser(files.length === x.files.length ? x : {}, files);
      fileStore.downloaded(x.id);
      toast.success(`Downloading ${files.length === 1 ? files[0].fileName : countLabel(files.length, 'file')}`);
    },
    [toast],
  );

  const act = useCallback(
    (key, x) => {
      if (key === 'download') download(x);
      if (key === 'link') {
        navigator.clipboard
          ?.writeText(new URL(fileHref(x), window.location.origin).href)
          .then(() => toast.success('Link to the export copied'))
          .catch(() => toast.error('Couldn’t copy the link'));
      }
      if (key === 'playlist') router.push(playlistHref(x));
      if (key === 'retry') {
        fileStore.retry(x.id);
        toast.info(`Exporting the failed ${x.files.filter((f) => f.status === 'failed').length === 1 ? 'file' : 'files'} again`);
      }
      if (key === 'cancel') {
        fileStore.cancel(x.id);
        toast.success(`Export of ${x.name} cancelled`);
      }
      if (key === 'delete') {
        confirm({
          title: `Delete the export of ${x.name}?`,
          content: `Its ${countLabel(x.files.length, 'file')} ${x.files.length === 1 ? 'is' : 'are'} deleted for everyone. The playlist stays. This can’t be undone.`,
          okText: 'Delete',
          okButtonProps: { danger: true },
          onOk: () => {
            fileStore.remove(x.id);
            toast.success(`Export of ${x.name} deleted`);
          },
        });
      }
      onAction?.(key, x);
    },
    [confirm, download, onAction, router, toast],
  );
  const columns = useMemo(() => fileColumns(act, { statuses, owners }), [act, statuses, owners]);

  return (
    <>
      <PageToolbar search={{ placeholder: 'Search files', value: query, onChange: (e) => setQuery(e.target.value) }} />
      <DataTable
        bordered
        rowKey="id"
        columns={columns}
        dataSource={current}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        // The Status and Exported by filters, applied by the server across every export.
        onChange={(_, filters) => {
          setStatuses(filters.status ?? []);
          setOwners(filters.exportedBy ?? []);
        }}
        expandable={{
          expandedRowKeys: expanded,
          onExpandedRowsChange: (keys) => setExpanded([...keys]),
          expandRowByClick: true,
          expandedRowRender: (x) => <ExportFiles x={x} onAction={act} onDownload={download} />,
        }}
        onRow={() => ({ style: { cursor: 'pointer' } })}
      />
      {modalHolder}
      {toastHolder}
    </>
  );
}

/**
 * An export's files, under its row: its settings and size, with the actions for all of them, then each file
 * with its own download. Your own export's clips can be renamed where they're listed.
 */
function ExportFiles({ x, onAction, onDownload }) {
  const status = statusOf(x);
  const own = !x.exportedBy;
  const size = sizeOf(x);
  const until = dayFormat.format(new Date(x.expires));
  const meta = [x.summary, size ? formatSize(size) : null, status === 'expired' ? `Deleted ${until}` : null].filter(Boolean).join(' · ');

  const columns = [
    // Whole, wrapping if it must. Yours can be renamed where it is.
    {
      title: 'Clip',
      dataIndex: 'clipTitle',
      render: (title, f) => (own ? <ClipName title={title} onRename={(next) => fileStore.renameFile(x.id, f.id, next)} /> : title),
    },
    { title: 'Angle', dataIndex: 'angle', width: 140, responsive: ['md'] },
    {
      title: 'Size',
      key: 'size',
      width: 120,
      render: (_, f) => <FileStatus file={f} />,
    },
    {
      key: 'download',
      title: <span className="files-sr-only">Download</span>,
      width: 56,
      align: 'center',
      onCell: () => ({ style: { paddingBlock: 0 } }),
      render: (_, f) =>
        f.status === 'ready' && (
          <Tooltip title="Download">
            <Button
              type="text"
              size="small"
              icon={<DownloadOutlined />}
              aria-label={`Download ${f.fileName ?? f.clipTitle}`}
              onClick={() => onDownload(x, [f])}
            />
          </Tooltip>
        ),
    },
  ];

  return (
    <div className="files-export">
      <div className="files-export-head">
        <span className="files-export-meta">{meta}</span>
        {own && status === 'exporting' && <Button onClick={() => onAction('cancel', x)}>Cancel export</Button>}
        {own && status === 'failed' && (
          <Button icon={<ReloadOutlined />} onClick={() => onAction('retry', x)}>
            Retry failed files
          </Button>
        )}
        {status !== 'expired' && (
          <Button icon={<DownloadOutlined />} disabled={!downloadable(x) || status === 'exporting'} onClick={() => onDownload(x)}>
            Download all
          </Button>
        )}
      </div>
      {status === 'expired' ? (
        <p className="files-export-gone">
          Exports are kept for {KEEP_DAYS} days, so these files have been deleted. Export the playlist again to get them back.
        </p>
      ) : (
        <Table className="files-export-table" size="small" rowKey="id" columns={columns} dataSource={x.files} pagination={false} />
      )}
    </div>
  );
}

/**
 * A clip's name, with a pencil beside it to rename it (shown on the row's hover, and always on touch). Renaming,
 * the name becomes a box in its place, its text exactly where the name's was and the row no taller: Enter or
 * clicking away keeps the new name, Esc the old; an empty name isn't kept. Done by keyboard, focus goes back to
 * the pencil.
 */
function ClipName({ title, onRename }) {
  const [editing, setEditing] = useState(false);
  const pencil = useRef(null);
  const ending = useRef(null);
  useEffect(() => {
    if (editing || !ending.current) return;
    if (ending.current === 'key') pencil.current?.focus();
    ending.current = null;
  }, [editing]);
  const finish = (how, value) => {
    if (ending.current) return;
    ending.current = how;
    const next = value?.trim();
    if (next && next !== title) onRename(next);
    setEditing(false);
  };
  if (editing) {
    return (
      <Input
        size="small"
        className="files-clip-input"
        defaultValue={title}
        autoFocus
        aria-label={`Rename ${title}`}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            finish('key');
          }
        }}
        onPressEnter={(e) => {
          // Kept here: the key would otherwise reach the pencil it hands focus back to, and open the box again.
          e.preventDefault();
          finish('key', e.currentTarget.value);
        }}
        onBlur={(e) => finish('blur', e.target.value)}
      />
    );
  }
  return (
    <span className="files-clip-name">
      <span>{title}</span>
      <Tooltip title="Rename">
        <Button
          ref={pencil}
          type="text"
          size="small"
          className="files-clip-edit"
          icon={<EditOutlined />}
          aria-label={`Rename ${title}`}
          onClick={() => setEditing(true)}
        />
      </Tooltip>
    </span>
  );
}

/** A file's size once made; otherwise how it's going: its percentage, Queued, or Failed. */
function FileStatus({ file }) {
  if (file.status === 'ready') return <span className="files-number">{file.size ? formatSize(file.size) : 'Done'}</span>;
  if (file.status === 'failed') return <span className="files-failed">Failed</span>;
  if (file.status === 'queued') return <span className="files-quiet">Queued</span>;
  return (
    <span className="files-number files-progress">
      <LoadingOutlined aria-hidden /> {file.progress ?? 0}%
    </span>
  );
}
