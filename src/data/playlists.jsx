import { CopyOutlined, DeleteOutlined, ExpandAltOutlined, MoreOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { OverflowMenu } from '../components/OverflowMenu';
import Link from 'next/link';
import { CellMeta } from '../components/DataTable';
import { Tooltip } from '../components/Tooltip';
import { TruncatedText } from '../components/TruncatedText';
import breakdown from '../stories/assets/clips/breakdown.jpg';
import lineout from '../stories/assets/clips/lineout.jpg';
import maul from '../stories/assets/clips/maul.jpg';
import referee from '../stories/assets/clips/referee.jpg';
import scrum from '../stories/assets/clips/scrum.jpg';
import stadium from '../stories/assets/clips/stadium.jpg';

// The Playlists page's data, for its two views: a table built like the Datasets one (Code-V1
// 166:19176), a bordered table that loads more as it's scrolled with a More menu at each row's end, and
// thumbnails grouped by month (Code-V1 615:27424). Who owns a playlist is You, or who shared it; one
// shared with you can only be opened or copied.

const rows = [
  ['New Playlist', '2026-10-22T13:19', 0],
  ['New Playlist', '2026-10-15T09:21', 13, 'Zach Linde'],
  ['Defence review', '2026-10-14T16:02', 12],
  ['Tuesday team meeting', '2026-10-13T08:45', 8, 'Amy Clarke'],
  ['Lineout analysis', '2026-10-10T11:30', 5],
  ['Kick-off receipts, round 4', '2026-10-08T14:12', 9],
  ['Opposition scouting: Ireland', '2026-10-06T10:05', 21, 'Rassie Pienaar'],
  ['Breakdown turnovers', '2026-10-03T15:40', 7],
  ['Set piece library', '2026-09-30T09:00', 34],
  ['Rookie clips for feedback', '2026-09-27T17:25', 11, 'Siya Kolisi'],
  ['Scrum penalties, season to date', '2026-09-24T12:18', 16],
  ['Exits from the 22', '2026-09-21T10:44', 6],
  ['Maul defence', '2026-09-18T13:03', 10, 'Zach Linde'],
  ['Half-time talk', '2026-09-16T18:30', 4],
  ['Try highlights', '2026-09-14T20:15', 27],
  ['Discipline review', '2026-09-11T09:52', 14, 'Amy Clarke'],
  ['Kicking game', '2026-09-08T11:11', 9],
  ['Counter-attack', '2026-09-05T16:37', 12],
  ['Restarts', '2026-09-02T08:20', 8],
  ['Pre-season friendlies', '2026-08-29T14:48', 19, 'John Smit'],
  ['Line speed', '2026-08-26T10:10', 5],
  ['Captain’s notes', '2026-08-23T19:05', 3],
  ['Attack shape, phase play', '2026-08-20T12:00', 22],
  ['Referee interpretations', '2026-08-17T15:15', 7, 'Rassie Pienaar'],
];

// Stand-ins for each playlist's first clip, taken in turn (the same frames as the playlist workspace's clips).
const frames = [maul, breakdown, referee, lineout, stadium, scrum].map((image) => image.src);

/** @typedef {{ id: string, name: string, edited: string, clips: number, sharedBy?: string, thumbnail?: string }} Playlist */

/** @type {Playlist[]} Most recently edited first. `thumbnail` is its first clip's frame (none without clips). */
export const playlists = rows.map(([name, edited, clips, sharedBy], i) => ({
  id: `p${i + 1}`,
  name,
  edited,
  clips,
  sharedBy,
  thumbnail: clips ? frames[i % frames.length] : undefined,
}));

/** @typedef {'everyone' | 'mine' | 'shared'} PlaylistOwner Whose playlists are shown. */

/**
 * Whose playlists the Owner filter's ticks show: one of them alone, or everyone's for both or neither.
 * @param {('mine' | 'shared')[]} owners
 * @returns {PlaylistOwner}
 */
export const ownerOf = (owners) => (owners.length === 1 ? owners[0] : 'everyone');

/** The line under a playlist's name in the thumbnail view: who owns it, and when it was last edited. */
export const playlistMeta = (playlist) => `${playlist.sharedBy ?? 'You'} · ${dayFormat.format(new Date(playlist.edited))}`;

/**
 * Playlists in runs by the month they were last edited, in the order given ("October 2026", then
 * "September 2026"): the thumbnail view's sections.
 * @param {Playlist[]} list Most recent first.
 * @returns {{ key: string, label: string, playlists: Playlist[] }[]}
 */
export function byMonth(list) {
  const months = [];
  for (const playlist of list) {
    const date = new Date(playlist.edited);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    if (months.at(-1)?.key !== key) months.push({ key, label: monthFormat.format(date), playlists: [] });
    months.at(-1).playlists.push(playlist);
  }
  return months;
}

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
// Under a name on narrow screens, where there's room for the day only.
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
// Under a card in the thumbnail view, whose month heading gives the year.
const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };

/** What a playlist's More menu offers: all of it for your own, Open and Duplicate for one shared with you. */
export function playlistMenuItems(playlist) {
  const own = !playlist.sharedBy;
  return [
    { key: 'open', icon: <ExpandAltOutlined />, label: 'Open' },
    own && { key: 'share', icon: <ShareAltOutlined />, label: 'Share' },
    { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
    own && { type: 'divider' },
    own && { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
  ].filter(Boolean);
}

/** Where a playlist opens: the playlist workspace (one sample playlist for now, whichever row it is). */
export const playlistHref = () => '/playlist';

/**
 * Name, Owner (filterable: yours, or shared with you), Clips, Last edited, then each row's More menu.
 * @param {(key: string, playlist: Playlist) => void} [onAction]
 * @param {{ owners?: ('mine' | 'shared')[] }} [view] The owners ticked in the Owner filter, which the server
 *   applies (see ownerOf: both, or neither, is everyone's); the table's onChange reports new ones, under `sharedBy`.
 */
export function playlistColumns(onAction, { owners = [] } = {}) {
  return [
    {
      title: 'Name',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      // On narrow screens, the hidden columns' owner, clip count and date go under it.
      render: (name, record) => (
        <>
          <Link href={playlistHref(record)} className="table-link" onClick={(e) => e.stopPropagation()}>
            <TruncatedText>{name}</TruncatedText>
          </Link>
          <CellMeta parts={[record.sharedBy ?? 'You', `${record.clips} ${record.clips === 1 ? 'clip' : 'clips'}`, shortDate.format(new Date(record.edited))]} />
        </>
      ),
    },
    // Filtered to one or the other, by the server.
    {
      title: 'Owner',
      dataIndex: 'sharedBy',
      width: 220,
      responsive: ['md'],
      filters: [
        { text: 'Mine', value: 'mine' },
        { text: 'Shared with me', value: 'shared' },
      ],
      // Checkboxes: tick one to see only those, both (or neither) for everyone's.
      filteredValue: owners.length ? owners : null,
      ellipsis: { showTitle: false },
      render: (sharedBy) => <TruncatedText>{sharedBy ?? 'You'}</TruncatedText>,
    },
    // Counts in a column of their own width, lined up on their first digit like the text around them.
    {
      title: 'Clips',
      dataIndex: 'clips',
      width: 120,
      responsive: ['md'],
      render: (clips) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{clips}</span>,
    },
    { title: 'Last edited', dataIndex: 'edited', width: 240, responsive: ['md'], render: (edited) => dateFormat.format(new Date(edited)) },
    {
      key: 'actions',
      title: <span style={visuallyHidden}>Actions</span>,
      width: 56,
      align: 'center',
      // Joins the Last edited column: no divider between them (table.css).
      className: 'table-actions',
      // Its clicks (and its menu's, which bubble through React's portal) stay out of the row's own click.
      onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
      render: (_, record) => (
        <OverflowMenu title={record.name} placement="bottomRight" menu={{ items: playlistMenuItems(record), onClick: ({ key }) => onAction?.(key, record) }}>
          <Tooltip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
          </Tooltip>
        </OverflowMenu>
      ),
    },
  ];
}

/**
 * Playlists whose name, or whoever shared them, contains the query, and whose owner is the one asked for.
 * @param {Playlist[]} all
 * @param {string} query
 * @param {PlaylistOwner} [owner]
 */
export function searchPlaylists(all, query, owner = 'everyone') {
  const q = query.trim().toLowerCase();
  return all.filter((p) => {
    if (owner === 'mine' && p.sharedBy) return false;
    if (owner === 'shared' && !p.sharedBy) return false;
    return !q || p.name.toLowerCase().includes(q) || p.sharedBy?.toLowerCase().includes(q);
  });
}

/** Stands in for the server: a batch of matching playlists from offset, after a short wait. */
export function fetchPlaylists(all, query, owner, offset, limit = 12) {
  const matches = searchPlaylists(all, query, owner);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: matches.slice(offset, offset + limit), total: matches.length }), 400));
}
