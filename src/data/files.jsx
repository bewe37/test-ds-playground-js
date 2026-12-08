'use client';

import { useSyncExternalStore } from 'react';
import { DeleteOutlined, DownloadOutlined, LinkOutlined, MoreOutlined, PlaySquareOutlined, ReloadOutlined, StopOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { ActionMenu } from '../components/ActionMenu';
import { CellMeta } from '../components/InfiniteTable';
import { countLabel } from '../components/PlaylistPanel/labels';
import { StatusTag } from '../components/StatusTag';
import { Tip } from '../components/Tip';
import { TruncatedText } from '../components/TruncatedText';

// The Files page's data: every export made from a playlist (the whole playlist, or the clips picked in
// it), with its files, kept so they can be downloaded again, by anyone it's shared with, until it
// expires. An export is a batch: a file for each clip and angle, made one at a time. The playlist's
// export toast follows the same export here, so one started there carries on after the playlist's
// closed, and shows on this page. Kept in the browser for the session, seeded on every load; a real
// backend would replace the store one for one.

/**
 * @typedef {import('../components/PlaylistPanel/ExportToast').ExportFile} ExportFile
 * @typedef {{
 *   id: string, name: string, playlist: string, exportedBy?: string, exported: string, expires: string,
 *   summary: string, files: ExportFile[], downloaded?: string,
 * }} Export `name`: what it's called (the playlist's name, or the playlist's and how many clips, for some of
 *   them). `exportedBy`: who made it; none for you. `expires`: when its files are deleted. `summary`: its
 *   settings ("1080p · Auto · 12 Mbps"). `downloaded`: when you last downloaded it.
 * @typedef {'exporting' | 'ready' | 'failed' | 'expired'} ExportStatus
 */

/** How long an export's files are kept. */
export const KEEP_DAYS = 14;
const DAY = 864e5;
const MB = 1e6;

const now = Date.now();
const daysAgo = (n, hour = 10) => new Date(new Date(now - n * DAY).setHours(hour, 15, 0, 0)).toISOString();
const expiry = (exported) => new Date(new Date(exported).getTime() + KEEP_DAYS * DAY).toISOString();

// A sample export's files: a clip each, on the angles given, sized as a 1080p clip of its length would be.
const clipFiles = (exportId, clips, { angles = ['Primary'], failed = [], exporting = -1, progress = 0 } = {}) =>
  clips.flatMap((title, i) =>
    angles.map((angle, j) => {
      const n = i * angles.length + j;
      const id = `${exportId}-${n}`;
      const base = { id, clipId: `${exportId}-clip-${i}`, clipTitle: title, angle, fileName: `${title} (${angle}).mp4` };
      if (failed.includes(n)) return { ...base, status: 'failed' };
      if (exporting >= 0 && n === exporting) return { ...base, status: 'exporting', progress };
      if (exporting >= 0 && n > exporting) return { ...base, status: 'queued' };
      return { ...base, status: 'ready', size: (64 + ((n * 37) % 90)) * MB };
    }),
  );

const sample = (id, name, playlist, exportedAgo, clips, options = {}) => {
  // Today's are minutes ago; older ones on their day, mid-morning.
  const exported = options.minutes != null ? new Date(now - options.minutes * 6e4).toISOString() : daysAgo(exportedAgo);
  return {
    id,
    name,
    playlist,
    exportedBy: options.by,
    exported,
    expires: expiry(exported),
    summary: options.summary ?? '1080p · Auto · 12 Mbps',
    files: clipFiles(id, clips, options),
    downloaded: options.downloaded ? daysAgo(options.downloaded) : undefined,
  };
};

/** @type {Export[]} Most recent first. */
const seed = [
  sample(
    'x1',
    'Defence review',
    'Defence review',
    0,
    ['Line speed off the ruck', 'Edge defence, left side', 'Missed tackle, 12 channel', 'Turnover at the breakdown'],
    {
      exporting: 2,
      progress: 40,
      minutes: 1,
    },
  ),
  // The one the sidebar's notification is about.
  sample(
    'x0',
    'New Playlist',
    'New Playlist',
    0,
    ['Kolisi carry, short-side press', 'Lineout steal', 'Scrum penalty', 'Maul try', 'Box kick chase', 'Restart'],
    { minutes: 5 },
  ),
  sample('x2', 'Lineout analysis', 'Lineout analysis', 1, ['Lineout steal', 'Final-minute lineout', 'Maul from the lineout'], {
    angles: ['Primary', 'Wide'],
    downloaded: 1,
  }),
  sample('x3', 'Tuesday team meeting', 'Tuesday team meeting', 2, ['Kick-off receipt', 'Box kick chase', 'Scrum penalty', 'Maul try', 'Restart'], {
    by: 'Amy Clarke',
  }),
  sample('x4', 'Kicking game, 3 clips', 'Kicking game', 3, ['Box kick chase', 'Exit from the 22', 'Contestable restart'], {
    failed: [1],
    summary: '720p · 8 Mbps',
  }),
  sample(
    'x5',
    'Set piece library',
    'Set piece library',
    6,
    ['Scrum, five metres out', 'Lineout, middle', 'Lineout, back', 'Scrum penalty', 'Restart, short', 'Restart, long'],
    {
      summary: '4K · 40 Mbps',
      downloaded: 5,
    },
  ),
  sample('x6', 'Opposition scouting: Ireland', 'Opposition scouting: Ireland', 9, ['Attack shape, phase play', 'Counter-attack', 'Exits'], {
    by: 'Rassie Pienaar',
  }),
  sample('x7', 'Try highlights', 'Try highlights', 20, ['Maul try', 'Counter-attack try', 'Intercept try'], { downloaded: 19 }),
];

let all = seed;
const listeners = new Set();
const set = (next) => {
  all = next;
  listeners.forEach((l) => l());
  tick();
};
const change = (id, part) => set(all.map((x) => (x.id === id ? { ...x, ...(typeof part === 'function' ? part(x) : part) } : x)));

const making = (file) => file.status === 'queued' || file.status === 'exporting';

/**
 * Where an export stands: expired (its files are gone), exporting (any file still to make), failed (any
 * that couldn't be made), or ready.
 * @param {Export} x @returns {ExportStatus}
 */
export function statusOf(x) {
  if (new Date(x.expires).getTime() <= Date.now()) return 'expired';
  if (x.files.some(making)) return 'exporting';
  if (x.files.some((f) => f.status === 'failed')) return 'failed';
  return 'ready';
}

/** How far an export's got, 0–100: finished files in full, the one being made by its progress; failed ones drop out. */
export function progressOf(x) {
  const counted = x.files.filter((f) => f.status !== 'failed');
  if (!counted.length) return 0;
  const done = counted.reduce((sum, f) => sum + (f.status === 'ready' ? 1 : f.status === 'exporting' ? (f.progress ?? 0) / 100 : 0), 0);
  return Math.round((done / counted.length) * 100);
}

/** The size of an export's finished files, in bytes. */
export const sizeOf = (x) => x.files.reduce((sum, f) => sum + (f.status === 'ready' ? (f.size ?? 0) : 0), 0);

// One step of each export being made, as the server would report them: the file being made gets further
// (or finishes, and the next starts). Runs while anything's exporting and someone's watching.
function advance(x) {
  const files = [...x.files];
  const i = files.findIndex((f) => f.status === 'exporting');
  if (i === -1) {
    const next = files.findIndex((f) => f.status === 'queued');
    if (next === -1) return x;
    files[next] = { ...files[next], status: 'exporting', progress: 0 };
  } else {
    const progress = Math.min(100, files[i].progress + 9);
    files[i] = progress < 100 ? { ...files[i], progress } : { ...files[i], status: 'ready', progress: undefined, size: (88 + ((i * 7) % 24)) * MB };
  }
  return { ...x, files };
}
let timer = null;
function tick() {
  if (timer || !listeners.size || !all.some((x) => x.files.some(making))) return;
  timer = setTimeout(() => {
    timer = null;
    set(all.map((x) => (x.files.some(making) ? advance(x) : x)));
  }, 120);
}

export const fileStore = {
  subscribe(listener) {
    listeners.add(listener);
    tick();
    return () => listeners.delete(listener);
  },
  getAll: () => all,
  get: (id) => all.find((x) => x.id === id),
  /**
   * Starts an export: kept from now, at the top, made a file at a time.
   * @param {{ name: string, playlist: string, summary: string, files: ExportFile[] }} job @returns {Export}
   */
  start(job) {
    const exported = new Date().toISOString();
    const x = { id: `x-${Date.now().toString(36)}`, exported, expires: expiry(exported), ...job };
    set([x, ...all]);
    return x;
  },
  /** Stops an export being made: it isn't kept. */
  cancel: (id) => set(all.filter((x) => x.id !== id)),
  remove: (id) => set(all.filter((x) => x.id !== id)),
  /** Makes its failed files again. */
  retry: (id) => change(id, (x) => ({ files: x.files.map((f) => (f.status === 'failed' ? { ...f, status: 'queued' } : f)) })),
  /** Renames one of its files: the clip's name in this export, and the name it downloads as. */
  renameFile: (id, fileId, title) =>
    change(id, (x) => ({ files: x.files.map((f) => (f.id === fileId ? { ...f, clipTitle: title, fileName: `${title} (${f.angle}).mp4` } : f)) })),
  /** Notes it as downloaded by you, now. */
  downloaded: (id) => change(id, { downloaded: new Date().toISOString() }),
};

/** Every export, kept current. */
export const useFiles = () => useSyncExternalStore(fileStore.subscribe, fileStore.getAll, () => seed);
/** One export, kept current (undefined once it's gone). */
export const useFile = (id) =>
  useSyncExternalStore(
    fileStore.subscribe,
    () => (id ? fileStore.get(id) : undefined),
    () => undefined,
  );

/**
 * Exports whose name or playlist, or whoever made them, contains the query; with statuses ticked, those only;
 * with owners ticked ('mine', 'shared'), those only.
 */
export function searchFiles(list, query, { statuses = [], owners = [] } = {}) {
  const q = query.trim().toLowerCase();
  return list.filter((x) => {
    if (statuses.length && !statuses.includes(statusOf(x))) return false;
    if (owners.length === 1 && (owners[0] === 'mine') === Boolean(x.exportedBy)) return false;
    return !q || [x.name, x.playlist, x.exportedBy ?? 'You'].some((s) => s.toLowerCase().includes(q));
  });
}

/** Stands in for the server: a batch of matching exports from offset, after a short wait. */
export function fetchFiles(list, query, filters, offset, limit = 12) {
  const found = searchFiles(list, query, filters);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: found.slice(offset, offset + limit), total: found.length }), 400));
}

/** Where an export is on the Files page: open, in view. */
export const fileHref = (x) => `/files?export=${encodeURIComponent(x.id)}`;

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
// Under a name on narrow screens, where there's room for the day only; and for when files are kept until.
export const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };

const statusFilters = [
  { text: 'Ready', value: 'ready' },
  { text: 'Exporting', value: 'exporting' },
  { text: 'Failed', value: 'failed' },
  { text: 'Expired', value: 'expired' },
];
const tones = { ready: 'success', exporting: 'info', failed: 'error', expired: 'neutral' };

/** Its status in words: Ready, Exporting with how far it's got, how many files failed, or Expired. */
export function statusText(x) {
  const status = statusOf(x);
  if (status === 'exporting') return `Exporting · ${progressOf(x)}%`;
  if (status === 'failed') return `${x.files.filter((f) => f.status === 'failed').length} failed`;
  return { ready: 'Ready', expired: 'Expired' }[status];
}

/** Whether it has files to download now: some made, and not yet deleted. */
export const downloadable = (x) => statusOf(x) !== 'expired' && x.files.some((f) => f.status === 'ready');

/**
 * What an export's More menu offers. Anyone it's shared with can download it, copy its link and open its
 * playlist; whoever made it can also retry the files that failed, cancel it while it's exporting, and
 * delete it.
 */
export function fileMenuItems(x) {
  const own = !x.exportedBy;
  const status = statusOf(x);
  return [
    { key: 'download', icon: <DownloadOutlined />, label: 'Download all', disabled: !downloadable(x) || status === 'exporting' },
    { key: 'link', icon: <LinkOutlined />, label: 'Copy link' },
    { key: 'playlist', icon: <PlaySquareOutlined />, label: 'Open playlist' },
    own && status === 'failed' && { key: 'retry', icon: <ReloadOutlined />, label: 'Retry failed files' },
    own && status === 'exporting' && { key: 'cancel', icon: <StopOutlined />, label: 'Cancel export' },
    own && { type: 'divider' },
    own && { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
  ].filter(Boolean);
}

/**
 * Name, Status and Exported by (each filterable, by the server), Files, Exported, then each row's More
 * menu. Its settings, size and how long it's kept are in the row's files, opened under it.
 * @param {(key: string, x: Export) => void} [onAction]
 * @param {{ statuses?: ExportStatus[], owners?: ('mine' | 'shared')[] }} [filters] The ticks in the Status
 *   and Exported by filters; the table's onChange reports new ones, under `status` and `exportedBy`.
 */
export function fileColumns(onAction, { statuses = [], owners = [] } = {}) {
  return [
    {
      title: 'Name',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      // On narrow screens, the hidden columns' status, file count and day go under it.
      render: (name, x) => (
        <>
          <TruncatedText>{name}</TruncatedText>
          <CellMeta parts={[statusText(x), countLabel(x.files.length, 'file'), dayFormat.format(new Date(x.exported))]} />
        </>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 160,
      responsive: ['md'],
      filters: statusFilters,
      filteredValue: statuses.length ? statuses : null,
      render: (_, x) => <StatusTag tone={tones[statusOf(x)]}>{statusText(x)}</StatusTag>,
    },
    {
      title: 'Files',
      key: 'files',
      width: 120,
      responsive: ['md'],
      render: (_, x) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{x.files.length}</span>,
    },
    {
      title: 'Exported by',
      dataIndex: 'exportedBy',
      width: 180,
      responsive: ['md'],
      filters: [
        { text: 'Me', value: 'mine' },
        { text: 'Shared with me', value: 'shared' },
      ],
      filteredValue: owners.length ? owners : null,
      ellipsis: { showTitle: false },
      render: (by) => <TruncatedText>{by ?? 'You'}</TruncatedText>,
    },
    { title: 'Exported', dataIndex: 'exported', width: 200, responsive: ['md'], render: (at) => dateFormat.format(new Date(at)) },
    {
      key: 'actions',
      title: <span style={visuallyHidden}>Actions</span>,
      width: 56,
      align: 'center',
      className: 'table-actions',
      // Its clicks (and its menu's, which bubble through React's portal) don't open or close the row.
      onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
      render: (_, x) => (
        <ActionMenu title={x.name} placement="bottomRight" menu={{ items: fileMenuItems(x), onClick: ({ key }) => onAction?.(key, x) }}>
          <Tip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${x.name}`} />
          </Tip>
        </ActionMenu>
      ),
    },
  ];
}
