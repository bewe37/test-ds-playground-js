import { CopyOutlined, DeleteOutlined, MoreOutlined, SettingOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { Tag } from '../components/Tag';
import { OverflowMenu } from '../components/OverflowMenu';
import Link from 'next/link';
import { CellMeta } from '../components/DataTable';
import { Tooltip } from '../components/Tooltip';
import { TruncatedText } from '../components/TruncatedText';
import { datasetStore } from './datasetsStore';

// The Datasets table (Code-V1 166:19176): its columns, search, and batches for the infinite scroll.
// The datasets themselves live in datasetsStore.

const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };

// What a dataset's More menu offers.
export const datasetMenuItems = [
  { key: 'settings', icon: <SettingOutlined />, label: 'Settings' },
  { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
  { type: 'divider' },
  { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
];

/**
 * The Datasets table's columns: Name (no filter: the search above finds by name), Type as a tag, Last Updated, Description last (it
 * takes the room that's left), then each row's More menu.
 * @param {(key: string, dataset: object) => void} [onAction] Called with the menu item's key and the row.
 */
export function datasetColumns(onAction) {
  return [
    {
      title: 'Name',
      dataIndex: 'name',
      ellipsis: { showTitle: false },
      // A link to its Settings page (the whole row opens it too; the link is for the keyboard and new tabs).
      // On narrow screens, the hidden columns' type and date go under it.
      render: (name, record) => (
        <>
          <Link href={datasetHref(record)} className="table-link" onClick={(e) => e.stopPropagation()}>
            <TruncatedText>{name}</TruncatedText>
          </Link>
          <CellMeta parts={[record.type, dateFormat.format(new Date(record.updated))]} />
        </>
      ),
    },
    { title: 'Type', dataIndex: 'type', responsive: ['md'], render: (type) => <Tag variant="outlined">{type}</Tag> },
    {
      title: 'Last Updated',
      dataIndex: 'updated',
      responsive: ['md'],
      render: (updated) => dateFormat.format(new Date(updated)),
    },
    // Cut to one line; the whole of it in a tooltip when it's cut (antd's own native title is off).
    {
      title: 'Description',
      dataIndex: 'description',
      responsive: ['md'],
      ellipsis: { showTitle: false },
      render: (text) => <TruncatedText>{text}</TruncatedText>,
    },
    {
      key: 'actions',
      // Named for screen readers; the column shows no heading.
      title: <span style={visuallyHidden}>Actions</span>,
      width: 56,
      align: 'center',
      // Joins the Description column: no divider between them (table.css).
      className: 'table-actions',
      // A small button with less padding, so the column keeps Figma's 54px rows.
      // Its clicks (and its menu's, which bubble through React's portal) stay out of the row's own click.
      onCell: () => ({ style: { paddingBlock: 0 }, onClick: (e) => e.stopPropagation() }),
      render: (_, record) => (
        <OverflowMenu title={record.name} placement="bottomRight" menu={{ items: datasetMenuItems, onClick: ({ key }) => onAction?.(key, record) }}>
          <Tooltip title="More actions">
            <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
          </Tooltip>
        </OverflowMenu>
      ),
    },
  ];
}

/** Where a dataset's Settings page is. */
export const datasetHref = (dataset) => `/datasets/${dataset.id}`;

/** Datasets whose name, description or type contains the query. */
export function searchDatasets(query) {
  const all = datasetStore.getAll();
  const q = query.trim().toLowerCase();
  if (!q) return all;
  return all.filter((d) => [d.name, d.description, d.type].some((field) => field.toLowerCase().includes(q)));
}

/**
 * Stands in for the server: the batch of matching datasets starting at offset, after a short wait.
 * @returns {Promise<{ rows: import('./datasetsSeed').Dataset[], total: number }>}
 */
export function fetchDatasets(query, offset, limit = 12) {
  const matches = searchDatasets(query);
  return new Promise((resolve) => setTimeout(() => resolve({ rows: matches.slice(offset, offset + limit), total: matches.length }), 400));
}
