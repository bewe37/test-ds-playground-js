'use client';

import { DeleteOutlined, MoreOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { OverflowMenu } from '../../../../components/OverflowMenu';
import { Tooltip } from '../../../../components/Tooltip';

// A row's actions, as everywhere else in the app (the tables, the playlist, the dataset's tag types):
// the vertical ⋯ at the end of the row, "More actions" on hover, and a menu whose last item is Delete,
// in red. Whatever deletes something that takes other things with it asks first; the row decides.

export const deleteItem = { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true };

/**
 * @param {{ name: string, items?: import('antd').MenuProps['items'], onAction: (key: string) => void, className?: string }} props
 *   name: what the row is, for the button's label ("More actions for Player").
 */
export function MoreActions({ name, items = [deleteItem], onAction, className }) {
  return (
    <OverflowMenu title={name} placement="bottomRight" menu={{ items, onClick: ({ key }) => onAction(key) }}>
      <Tooltip title="More actions">
        <Button className={className} type="text" size="small" icon={<MoreOutlined />} aria-label={`More actions for ${name}`} />
      </Tooltip>
    </OverflowMenu>
  );
}
