'use client';

import { MoreOutlined } from '@ant-design/icons';
import { Button, theme as antdTheme } from 'antd';
import { ActionMenu } from '../ActionMenu';
import { Tip } from '../Tip';
import './StructureTree.css';

// Code-V1 Session Structure tree (Dataset Settings, 166:19490): a root row, and under it each item
// in its own row, nested a step in per level and joined to its parent by lines. A row opens (onSelect)
// on click, and has a More menu; the selected row is outlined. Items whose parent isn't in the list sit
// under the root.

/**
 * @typedef {object} StructureItem
 * @property {string} id
 * @property {string | null} parentId null: under the root.
 * @property {import('react').ReactNode} label
 * @property {string} [name] The label as text, for its More button's name.
 * @property {import('react').ReactNode} [meta] Quieter text after the label (a count).
 * @property {boolean} [pending] Being added: shown, but without a menu.
 */

/**
 * @param {object} props
 * @param {import('react').ReactNode} props.rootLabel
 * @param {StructureItem[]} props.items In order among their siblings.
 * @param {string | null} [props.selectedId]
 * @param {(id: string) => void} [props.onSelect]
 * @param {(item: StructureItem) => import('antd').MenuProps['items']} [props.menuItems]
 * @param {(key: string, item: StructureItem) => void} [props.onMenuClick]
 * @param {string} [props.label] Names the tree for screen readers.
 */
export function StructureTree({ rootLabel, items, selectedId, onSelect, menuItems, onMenuClick, label = 'Structure' }) {
  const { token } = antdTheme.useToken();
  const ids = new Set(items.map((item) => item.id));
  const childrenOf = (parentId) => items.filter((item) => (parentId === null ? item.parentId === null || !ids.has(item.parentId) : item.parentId === parentId));

  const renderLevel = (parentId) => {
    const level = childrenOf(parentId);
    if (!level.length) return null;
    return (
      <ul className="structure-tree-children">
        {level.map((item) => (
          <li key={item.id} className="structure-tree-item">
            <div className="structure-tree-row" data-selected={item.id === selectedId || undefined} data-pending={item.pending || undefined}>
              <button
                type="button"
                className="structure-tree-open"
                aria-pressed={item.id === selectedId}
                onClick={() => onSelect?.(item.id)}
                disabled={item.pending}
              >
                <span className="structure-tree-label">{item.label}</span>
                {item.meta && (
                  <span className="structure-tree-meta" style={{ color: token.colorTextSecondary }}>
                    {item.meta}
                  </span>
                )}
              </button>
              {menuItems && !item.pending && (
                <ActionMenu title={item.name} placement="bottomRight" menu={{ items: menuItems(item), onClick: ({ key }) => onMenuClick?.(key, item) }}>
                  <Tip title="More actions">
                    <Button
                      className="structure-tree-more"
                      type="text"
                      size="small"
                      icon={<MoreOutlined />}
                      aria-label={item.name ? `More actions for ${item.name}` : 'More actions'}
                    />
                  </Tip>
                </ActionMenu>
              )}
            </div>
            {renderLevel(item.id)}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div
      className="structure-tree"
      role="region"
      aria-label={label}
      style={{
        '--structure-line': token.colorBorder,
        '--structure-row-bg': token.colorFillQuaternary,
        '--structure-row-border': token.colorBorder,
        // Not controlItemBgActive (a selected item's fill): the root isn't selected, it's the parent.
        '--structure-root-bg': token.colorFillTertiary,
        '--structure-root-color': token.colorText,
        '--structure-selected': token.colorText,
        '--structure-radius': `${token.borderRadiusLG}px`,
        '--structure-focus': token.colorPrimaryBorder,
      }}
    >
      <div className="structure-tree-root">{rootLabel}</div>
      {renderLevel(null)}
    </div>
  );
}
