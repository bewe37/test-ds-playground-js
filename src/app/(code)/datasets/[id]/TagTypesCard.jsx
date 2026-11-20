'use client';

import { useState } from 'react';
import { DeleteOutlined, EditOutlined, MoreOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Dropdown, Flex, Input, Table, theme as antdTheme } from 'antd';
import { SettingsCard } from '../../../../components/SettingsCard';
import { Tip } from '../../../../components/Tip';
import { TruncatedText } from '../../../../components/TruncatedText';

// Tag Types (Dataset Settings, 166:19490): the dataset's categories, in the table Figma shows. A row
// is edited in place, from its More menu: name and description become fields, with Cancel and Save.
// Add Tag Type starts a new row the same way, at the end; cancelled before it's saved, it's gone.

const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' };
const newId = () => `tag-${Math.random().toString(36).slice(2, 8)}`;

/**
 * @param {object} props
 * @param {import('../../../../data/datasetsSeed').TagType[]} props.tagTypes
 * @param {(tagTypes: import('../../../../data/datasetsSeed').TagType[]) => void} props.onChange
 * @param {(tagType: import('../../../../data/datasetsSeed').TagType) => void} props.onDelete Asks first if it's in use.
 */
export function TagTypesCard({ tagTypes, onChange, onDelete }) {
  const { token } = antdTheme.useToken();
  // The row being edited, and what's typed so far. isNew: added, not yet saved.
  const [editing, setEditing] = useState(/** @type {{ id: string, name: string, description: string, isNew?: boolean } | null} */ (null));

  const rows = editing?.isNew ? [...tagTypes, editing] : tagTypes;
  const save = () => {
    const name = editing.name.trim();
    if (!name) return;
    const saved = { id: editing.id, name, description: editing.description.trim() };
    onChange(editing.isNew ? [...tagTypes, saved] : tagTypes.map((t) => (t.id === saved.id ? saved : t)));
    setEditing(null);
  };
  const keys = (e) => {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') setEditing(null);
  };

  const columns = [
    {
      title: 'Tag Type',
      dataIndex: 'name',
      width: '40%',
      filters: tagTypes.map(({ name }) => ({ text: name, value: name })),
      onFilter: (value, record) => record.name === value,
      ellipsis: { showTitle: false },
      render: (name, record) =>
        editing?.id === record.id ? (
          <Input
            autoFocus
            aria-label="Tag type name"
            placeholder="Name"
            value={editing.name}
            status={editing.name.trim() ? undefined : 'error'}
            onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            onKeyDown={keys}
          />
        ) : (
          <TruncatedText>{name}</TruncatedText>
        ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      ellipsis: { showTitle: false },
      render: (description, record) =>
        editing?.id === record.id ? (
          <Flex gap={token.marginXS}>
            <Input
              aria-label="Tag type description"
              placeholder="What it records"
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              onKeyDown={keys}
            />
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="primary" disabled={!editing.name.trim()} onClick={save}>
              Save
            </Button>
          </Flex>
        ) : (
          <TruncatedText>{description}</TruncatedText>
        ),
    },
    {
      key: 'actions',
      title: <span style={visuallyHidden}>Actions</span>,
      width: 56,
      align: 'center',
      className: 'table-actions',
      onCell: () => ({ style: { paddingBlock: 0 } }),
      render: (_, record) =>
        editing?.id !== record.id && (
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: [
                { key: 'edit', icon: <EditOutlined />, label: 'Edit' },
                { type: 'divider' },
                { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
              ],
              onClick: ({ key }) => (key === 'edit' ? setEditing({ ...record }) : onDelete(record)),
            }}
          >
            <Tip title="More actions">
              <Button type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${record.name}`} />
            </Tip>
          </Dropdown>
        ),
    },
  ];

  return (
    <SettingsCard title="Tag Types" description="Manage the categories of information available in this dataset.">
      <Button
        icon={<PlusOutlined />}
        style={{ alignSelf: 'flex-start' }}
        disabled={Boolean(editing)}
        onClick={() => setEditing({ id: newId(), name: '', description: '', isNew: true })}
      >
        Add Tag Type
      </Button>
      <Table bordered rowKey="id" columns={columns} dataSource={rows} pagination={false} />
    </SettingsCard>
  );
}
