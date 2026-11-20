import { AppstoreOutlined, CopyOutlined, DeleteOutlined, MoreOutlined, PlayCircleOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Button, Dropdown, Flex, Tag } from 'antd';
import Link from 'next/link';
import { Tip } from '../components/Tip';
import { TruncatedText } from '../components/TruncatedText';

// The Matches page's table, built like Datasets and Playlists: search (and a date range) above, a
// bordered table that loads more as it's scrolled, a More menu at each row's end, and one line a row.
// A match's teams and round are tags, each column filterable from its header.

const rows = [
  ['peter test match', '2026-11-02T00:59', [], null],
  ['Springboks vs New Zealand (copy)', '2026-09-18T05:06', ['Springboks', 'All Blacks'], '4'],
  ['Springboks vs New Zealand', '2026-08-22T11:10', ['Springboks', 'All Blacks'], '4'],
  ['Rugby Coding Test', '2026-05-12T07:57', ['All Blacks', 'Springboks'], 'Final'],
  ['Wallabies vs Pumas', '2026-04-18T15:05', ['Wallabies', 'Pumas'], '3'],
  ['Ireland vs France', '2026-03-14T16:45', ['Ireland', 'France'], '5'],
  ['England vs Scotland', '2026-02-28T14:15', ['England', 'Scotland'], '3'],
  ['Wales vs Italy', '2026-02-07T17:00', ['Wales', 'Italy'], '1'],
  ['All Blacks vs Wallabies', '2025-10-11T19:35', ['All Blacks', 'Wallabies'], 'Bledisloe 2'],
  ['Brendan Test', '2025-09-26T10:00', [], 'Round 1'],
  ['Session Test Event', '2025-09-24T00:00', [], null],
  ['Apex Sport Test', '2025-09-23T08:50', [], 'Round 1'],
  ['Pumas vs Springboks', '2025-09-13T14:10', ['Pumas', 'Springboks'], '5'],
  ['Boland Test Streams', '2025-08-22T03:48', [], null],
  ['Custom Monitoring Layout Test', '2025-08-21T07:29', [], null],
  ['Springboks vs Wallabies', '2025-08-16T17:10', ['Springboks', 'Wallabies'], '1'],
  ['Japan vs Fiji', '2025-07-26T13:45', ['Japan', 'Fiji'], 'Pacific 2'],
  ['Samoa vs Tonga', '2025-07-19T15:00', ['Samoa', 'Tonga'], 'Pacific 1'],
  ['Lions vs Wallabies, 1st Test', '2025-07-19T20:00', ['Lions', 'Wallabies'], 'Test 1'],
  ['Lions vs Wallabies, 2nd Test', '2025-07-26T20:00', ['Lions', 'Wallabies'], 'Test 2'],
  ['Lions vs Wallabies, 3rd Test', '2025-08-02T20:00', ['Lions', 'Wallabies'], 'Test 3'],
  ['Scotland vs Fiji', '2025-06-28T18:30', ['Scotland', 'Fiji'], null],
  ['Ireland vs Georgia', '2025-07-05T18:00', ['Ireland', 'Georgia'], null],
  ['France vs New Zealand', '2025-07-12T09:05', ['France', 'All Blacks'], '2'],
];

/** @typedef {{ id: string, name: string, date: string, teams: string[], round: string | null }} Match */

/** @type {Match[]} Most recent first. */
export const matches = rows
  .map(([name, date, teams, round], i) => ({ id: `m${i + 1}`, name, date, teams, round }))
  .sort((a, b) => b.date.localeCompare(a.date));

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
const distinct = (values) => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

/** What a match's More menu offers. */
export const matchMenuItems = [
  { key: 'open', icon: <PlayCircleOutlined />, label: 'Open' },
  { key: 'share', icon: <ShareAltOutlined />, label: 'Share' },
  { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
  { key: 'layout', icon: <AppstoreOutlined />, label: 'Stream layout' },
  { type: 'divider' },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

/** Where a match opens: the player (one sample match for now, whichever row it is). */
export const matchHref = () => '/playlist';

/**
 * Match, Teams and Round (each filterable), Date, then each row's More menu.
 * @param {Match[]} all For the filters' choices.
 * @param {(key: string, match: Match) => void} [onAction]
 */
export function matchColumns(all, onAction) {
  return [
    {
      title: 'Match',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      render: (name, record) => (
        <Link href={matchHref(record)} className="table-link" onClick={(e) => e.stopPropagation()}>
          <TruncatedText>{name}</TruncatedText>
        </Link>
      ),
    },
    {
      title: 'Teams',
      dataIndex: 'teams',
      width: 280,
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
      width: 160,
      filters: distinct(all.map((m) => m.round).filter(Boolean)).map((round) => ({ text: round, value: round })),
      onFilter: (round, record) => record.round === round,
      render: (round) => round && <Tag variant="outlined">{round}</Tag>,
    },
    { title: 'Date', dataIndex: 'date', width: 240, render: (date) => dateFormat.format(new Date(date)) },
    {
      key: 'actions',
      title: <span style={visuallyHidden}>Actions</span>,
      width: 56,
      align: 'center',
      // Joins the Date column: no divider between them (table.css).
      className: 'table-actions',
      // Its clicks (and its menu's, which bubble through React's portal) stay out of the row's own click.
      onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
      render: (_, record) => (
        <Dropdown trigger={['click']} placement="bottomRight" menu={{ items: matchMenuItems, onClick: ({ key }) => onAction?.(key, record) }}>
          <Tip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
          </Tip>
        </Dropdown>
      ),
    },
  ];
}

/**
 * Matches whose name, teams or round contain the query, and (with a range) played within it.
 * @param {Match[]} all
 * @param {string} query
 * @param {[import('dayjs').Dayjs, import('dayjs').Dayjs] | null} [range] Days, start and end included.
 */
export function searchMatches(all, query, range) {
  const q = query.trim().toLowerCase();
  const from = range?.[0]?.startOf('day').valueOf();
  const to = range?.[1]?.endOf('day').valueOf();
  return all.filter((m) => {
    if (q && ![m.name, m.round ?? '', ...m.teams].some((field) => field.toLowerCase().includes(q))) return false;
    const at = new Date(m.date).valueOf();
    return (from === undefined || at >= from) && (to === undefined || at <= to);
  });
}

/** Stands in for the server: a batch of matching matches from offset, after a short wait. */
export function fetchMatches(all, query, range, offset, limit = 12) {
  const found = searchMatches(all, query, range);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: found.slice(offset, offset + limit), total: found.length }), 400));
}
