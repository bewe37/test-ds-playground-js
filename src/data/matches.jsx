import { useSyncExternalStore } from 'react';
import { AppstoreOutlined, CopyOutlined, DeleteOutlined, EditOutlined, MoreOutlined, PlayCircleOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Button, DatePicker, Flex } from 'antd';
import { Tag } from '../components/Tag';
import { OverflowMenu } from '../components/OverflowMenu';
import Link from 'next/link';
import { CellMeta } from '../components/DataTable';
import { Tooltip } from '../components/Tooltip';
import { TruncatedText } from '../components/TruncatedText';

// The Matches page's table, built like Datasets and Playlists: search (and a date range) above, a
// bordered table that loads more as it's scrolled, a More menu at each row's end, and one line a row.
// A match's teams are tags, filterable from their header; its round is a number, sorted from its header;
// and its date is filtered to a range from its header.

const rows = [
  ['peter test match', '2026-11-02T00:59', [], null],
  ['Springboks vs New Zealand (copy)', '2026-09-18T05:06', ['Springboks', 'All Blacks'], 4],
  ['Springboks vs New Zealand', '2026-08-22T11:10', ['Springboks', 'All Blacks'], 4],
  ['Rugby Coding Test', '2026-05-12T07:57', ['All Blacks', 'Springboks'], null],
  ['Wallabies vs Pumas', '2026-04-18T15:05', ['Wallabies', 'Pumas'], 3],
  ['Ireland vs France', '2026-03-14T16:45', ['Ireland', 'France'], 5],
  ['England vs Scotland', '2026-02-28T14:15', ['England', 'Scotland'], 3],
  ['Wales vs Italy', '2026-02-07T17:00', ['Wales', 'Italy'], 1],
  ['All Blacks vs Wallabies', '2025-10-11T19:35', ['All Blacks', 'Wallabies'], 2],
  ['Brendan Test', '2025-09-26T10:00', [], 1],
  ['Session Test Event', '2025-09-24T00:00', [], null],
  ['Apex Sport Test', '2025-09-23T08:50', [], 1],
  ['Pumas vs Springboks', '2025-09-13T14:10', ['Pumas', 'Springboks'], 5],
  ['Boland Test Streams', '2025-08-22T03:48', [], null],
  ['Custom Monitoring Layout Test', '2025-08-21T07:29', [], null],
  ['Springboks vs Wallabies', '2025-08-16T17:10', ['Springboks', 'Wallabies'], 1],
  ['Japan vs Fiji', '2025-07-26T13:45', ['Japan', 'Fiji'], 2],
  ['Samoa vs Tonga', '2025-07-19T15:00', ['Samoa', 'Tonga'], 1],
  ['Lions vs Wallabies, 1st Test', '2025-07-19T20:00', ['Lions', 'Wallabies'], 1],
  ['Lions vs Wallabies, 2nd Test', '2025-07-26T20:00', ['Lions', 'Wallabies'], 2],
  ['Lions vs Wallabies, 3rd Test', '2025-08-02T20:00', ['Lions', 'Wallabies'], 3],
  ['Scotland vs Fiji', '2025-06-28T18:30', ['Scotland', 'Fiji'], null],
  ['Ireland vs Georgia', '2025-07-05T18:00', ['Ireland', 'Georgia'], null],
  ['France vs New Zealand', '2025-07-12T09:05', ['France', 'All Blacks'], 2],
];

/**
 * @typedef {{ id: string, name: string, date: string, teams: string[], round: number | null,
 *   datasetId?: string, video?: string, properties?: Record<string, any> }} Match
 *   One created here (Create match) also has the dataset it's coded in, its video link, and its match page
 *   as filled in (see MatchPagePreview's MatchValues).
 */

/** @type {Match[]} Most recent first. */
export const matches = rows
  .map(([name, date, teams, round], i) => ({ id: `m${i + 1}`, name, date, teams, round }))
  .sort((a, b) => b.date.localeCompare(a.date));

// The matches, kept in the browser for the session (as the datasets are): the sample ones, and any
// created (Create match) ahead of them. The table reads them when it opens; a match's Settings change
// and delete them; the coding page finds one by its id.
let all = matches;
let nextMatch = 0;
const listeners = new Set();
const setAll = (next) => {
  all = next;
  listeners.forEach((l) => l());
};
export const matchStore = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  /** @returns {Match[]} The ones created, newest first, then the sample ones. */
  getAll: () => all,
  /** @returns {Match | undefined} */
  get: (id) => all.find((m) => m.id === id),
  /** @param {Omit<Match, 'id'>} match @returns {Match} */
  add(match) {
    const added = { ...match, id: `m-new-${Date.now().toString(36)}-${nextMatch++}` };
    setAll([added, ...all]);
    return added;
  },
  /** @param {string} id @param {Partial<Match>} part */
  update: (id, part) => setAll(all.map((m) => (m.id === id ? { ...m, ...part } : m))),
  remove: (id) => setAll(all.filter((m) => m.id !== id)),
};

/** One match, kept current (undefined once it's deleted). */
export const useMatch = (id) =>
  useSyncExternalStore(
    matchStore.subscribe,
    () => matchStore.get(id),
    () => matches.find((m) => m.id === id),
  );

/** Where a match's Settings are. */
export const matchSettingsHref = (match) => `/matches/${match.id}`;

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
// Under a match's name on narrow screens, where there's room for the day only.
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
const distinct = (values) => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

/** What a match's More menu offers. */
export const matchMenuItems = [
  { key: 'open', icon: <PlayCircleOutlined />, label: 'Open' },
  { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
  { key: 'share', icon: <ShareAltOutlined />, label: 'Share' },
  { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
  { key: 'layout', icon: <AppstoreOutlined />, label: 'Stream layout' },
  { type: 'divider' },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

/** Where a match opens: its coding page, to code it with the template. */
export const matchHref = (match) => `/coding/${match.id}`;

/** How the matches are sorted: by round, either way; null keeps the most recent first. */
/** @typedef {{ field: 'round', order: 'ascend' | 'descend' } | null} MatchSort */

/**
 * Match and Teams (filterable), Round (sortable), Date (filtered to a range), then each row's More menu.
 * @param {Match[]} all For the Teams filter's choices.
 * @param {(key: string, match: Match) => void} [onAction]
 * @param {{ range?: [import('dayjs').Dayjs, import('dayjs').Dayjs] | null, onRangeChange?: (range: [import('dayjs').Dayjs, import('dayjs').Dayjs] | null) => void, sort?: MatchSort, spanActions?: boolean }} [view]
 *   The date range and sort in force, which the server applies (they reach past the rows loaded so far),
 *   and whether Date's header spans the actions column (not on narrow screens, where Date is hidden).
 */
export function matchColumns(all, onAction, { range = null, onRangeChange, sort = null, spanActions = true } = {}) {
  return [
    {
      title: 'Match',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      // On narrow screens, the hidden columns' teams, round and day go under it.
      render: (name, record) => (
        <>
          <Link href={matchHref(record)} className="table-link" onClick={(e) => e.stopPropagation()}>
            <TruncatedText>{name}</TruncatedText>
          </Link>
          <CellMeta parts={[record.teams.join(' v '), record.round !== null ? `Round ${record.round}` : null, shortDate.format(new Date(record.date))]} />
        </>
      ),
    },
    {
      title: 'Teams',
      dataIndex: 'teams',
      width: 280,
      responsive: ['md'],
      filters: distinct(all.flatMap((m) => m.teams)).map((team) => ({ text: team, value: team })),
      filterSearch: true,
      onFilter: (team, record) => record.teams.includes(team),
      // On one line: two teams fit; any more are cut, not wrapped.
      render: (teams) => (
        <Flex gap={4} wrap={false} style={{ overflow: 'hidden' }}>
          {teams.map((team) => (
            <Tag key={team} variant="outlined" style={{ marginInlineEnd: 0, flexShrink: 0 }}>
              {team}
            </Tag>
          ))}
        </Flex>
      ),
    },
    {
      title: 'Round',
      dataIndex: 'round',
      width: 120,
      responsive: ['md'],
      // Sorted by the server, across every match, not just those loaded.
      sorter: true,
      sortDirections: ['ascend', 'descend'],
      sortOrder: sort?.field === 'round' ? sort.order : null,
      render: (round) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{round}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      width: 240,
      responsive: ['md'],
      // Its header takes in the actions column's too (whose own is hidden), so the filter icon sits at
      // the table's right edge, over the rows' More buttons, rather than partway along.
      colSpan: spanActions ? 2 : 1,
      onHeaderCell: () => ({ className: spanActions ? 'table-header-over-actions' : undefined }),
      // Filtered to a range, picked in the header's dropdown; the filter icon lights while one is set.
      filtered: Boolean(range),
      filterDropdown: ({ close, visible }) => (
        <div className="table-date-range-filter" onKeyDown={(e) => e.stopPropagation()}>
          <DatePicker.RangePicker
            aria-label="Played between"
            placeholder={['Start date', 'End date']}
            value={range}
            allowClear
            // The calendar is open with the dropdown (one click, not two) and part of it: rendered inside
            // and laid out under the field (table.css), one surface rather than a second popup below.
            open={visible}
            getPopupContainer={(node) => node.parentElement}
            onChange={(dates) => {
              onRangeChange?.(dates?.[0] && dates?.[1] ? dates : null);
              close();
            }}
          />
        </div>
      ),
      render: (date) => dateFormat.format(new Date(date)),
    },
    {
      key: 'actions',
      title: <span style={visuallyHidden}>Actions</span>,
      // No header of its own: Date's spans it (each row's More button still has its own label).
      colSpan: spanActions ? 0 : 1,
      width: 56,
      align: 'center',
      // Joins the Date column: no divider between them (table.css).
      className: 'table-actions',
      // Its clicks (and its menu's, which bubble through React's portal) stay out of the row's own click.
      onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
      render: (_, record) => (
        <OverflowMenu title={record.name} placement="bottomRight" menu={{ items: matchMenuItems, onClick: ({ key }) => onAction?.(key, record) }}>
          <Tooltip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
          </Tooltip>
        </OverflowMenu>
      ),
    },
  ];
}

/**
 * Matches whose name or teams contain the query, and (with a range) played within it, sorted as asked.
 * @param {Match[]} all
 * @param {string} query
 * @param {[import('dayjs').Dayjs, import('dayjs').Dayjs] | null} [range] Days, start and end included.
 * @param {MatchSort} [sort] Matches with no round go last either way.
 */
export function searchMatches(all, query, range, sort = null) {
  const q = query.trim().toLowerCase();
  const from = range?.[0]?.startOf('day').valueOf();
  const to = range?.[1]?.endOf('day').valueOf();
  const found = all.filter((m) => {
    if (q && ![m.name, ...m.teams].some((field) => field.toLowerCase().includes(q))) return false;
    const at = new Date(m.date).valueOf();
    return (from === undefined || at >= from) && (to === undefined || at <= to);
  });
  if (!sort) return found;
  const dir = sort.order === 'ascend' ? 1 : -1;
  return [...found].sort((a, b) => (a.round === null) - (b.round === null) || dir * ((a.round ?? 0) - (b.round ?? 0)));
}

/** Stands in for the server: a batch of matching matches from offset, after a short wait. */
export function fetchMatches(all, query, range, sort, offset, limit = 12) {
  const found = searchMatches(all, query, range, sort);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: found.slice(offset, offset + limit), total: found.length }), 400));
}
