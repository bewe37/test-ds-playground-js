import { CheckOutlined, SwapOutlined } from '@ant-design/icons';
import { Flex } from 'antd';

// The footer menu's Switch dataset submenu: each dataset with its avatar, the current one ticked. Put
// it in the Sidebar's userMenu items, and pass the current dataset's name, colour and logo to the
// Sidebar (datasetLabel, tenantColor, tenantLogo) so the footer row shows it.

/**
 * @typedef {{ key: string, name: string, color: string, logo?: import('react').ReactNode }} SidebarDataset
 */

/** A dataset's avatar: the footer's tenant circle at any size. Takes className so antd's menu can space it like an icon. */
export function DatasetAvatar({ dataset, size, className }) {
  return (
    <Flex
      align="center"
      justify="center"
      className={className}
      style={{ width: size, height: size, borderRadius: '50%', background: dataset.color, flexShrink: 0 }}
    >
      {/* 36: the footer avatar the logo is sized for. */}
      <span style={{ display: 'flex', transform: `scale(${size / 36})` }}>{dataset.logo}</span>
    </Flex>
  );
}

/** Clicks on the submenu's items have keys starting with this, then the dataset's key. */
export const datasetKeyPrefix = 'dataset:';

/**
 * The Switch dataset item, for a userMenu's items. Its clicks come to the menu's onClick with keys
 * `dataset:<key>` (see datasetFromKey).
 * @param {SidebarDataset[]} datasets
 * @param {string} current The current dataset's key.
 */
export function switchDatasetItem(datasets, current) {
  return {
    key: 'dataset',
    icon: <SwapOutlined />,
    label: 'Switch dataset',
    children: datasets.map((d) => ({
      key: `${datasetKeyPrefix}${d.key}`,
      icon: <DatasetAvatar dataset={d} size={20} />,
      label: d.name,
      extra: d.key === current ? <CheckOutlined /> : undefined,
    })),
  };
}

/** The dataset key a menu click picked, or null when it wasn't one of the datasets. */
export const datasetFromKey = (key) => (key.startsWith(datasetKeyPrefix) ? key.slice(datasetKeyPrefix.length) : null);
