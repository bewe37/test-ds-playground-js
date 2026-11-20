import { CopyOutlined, DeleteOutlined, ExpandAltOutlined, MoreOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Button, Dropdown } from 'antd';
import Link from 'next/link';
import { Tip } from '../components/Tip';
import { TruncatedText } from '../components/TruncatedText';

// The Playlists page's table, built like the Datasets one (Code-V1 166:19176): search above, a
// bordered table that loads more as it's scrolled, and a More menu at each row's end. Every row is one
// line: who owns a playlist is a column of its own (You, or who shared it), and one shared with you
// can only be opened or copied.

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

/** @typedef {{ id: string, name: string, edited: string, clips: number, sharedBy?: string }} Playlist */

/** @type {Playlist[]} Most recently edited first. */
export const playlists = rows.map(([name, edited, clips, sharedBy], i) => ({ id: `p${i + 1}`, name, edited, clips, sharedBy }));

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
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
 */
export function playlistColumns(onAction) {
  return [
    {
      title: 'Name',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      render: (name, record) => (
        <Link href={playlistHref(record)} className="table-link" onClick={(e) => e.stopPropagation()}>
          <TruncatedText>{name}</TruncatedText>
        </Link>
      ),
    },
    {
      title: 'Owner',
      dataIndex: 'sharedBy',
      width: 220,
      filters: [
        { text: 'Mine', value: 'mine' },
        { text: 'Shared with me', value: 'shared' },
      ],
      onFilter: (value, record) => (value === 'mine' ? !record.sharedBy : Boolean(record.sharedBy)),
      ellipsis: { showTitle: false },
      render: (sharedBy) => <TruncatedText>{sharedBy ?? 'You'}</TruncatedText>,
    },
    // Counts in a column of their own width, lined up on their first digit like the text around them.
    { title: 'Clips', dataIndex: 'clips', width: 120, render: (clips) => <span style={{ fontVariantNumeric: 'tabular-nums' }}>{clips}</span> },
    { title: 'Last edited', dataIndex: 'edited', width: 240, render: (edited) => dateFormat.format(new Date(edited)) },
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
        <Dropdown trigger={['click']} placement="bottomRight" menu={{ items: playlistMenuItems(record), onClick: ({ key }) => onAction?.(key, record) }}>
          <Tip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
          </Tip>
        </Dropdown>
      ),
    },
  ];
}

/** Playlists whose name, or whoever shared them, contains the query. */
export function searchPlaylists(all, query) {
  const q = query.trim().toLowerCase();
  if (!q) return all;
  return all.filter((p) => p.name.toLowerCase().includes(q) || p.sharedBy?.toLowerCase().includes(q));
}

/** Stands in for the server: a batch of matching playlists from offset, after a short wait. */
export function fetchPlaylists(all, query, offset, limit = 12) {
  const matches = searchPlaylists(all, query);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: matches.slice(offset, offset + limit), total: matches.length }), 400));
}
