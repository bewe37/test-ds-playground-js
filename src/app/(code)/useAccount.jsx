'use client';

import { LogoutOutlined, UserOutlined } from '@ant-design/icons';
import { datasetFromKey, switchDatasetItem } from '../../components/Sidebar';
import tenantAtp from '../../components/Sidebar/assets/tenant-atp.svg';
import { useDataset } from '../providers';

// The signed-in person and the dataset they're in, as every page's sidebar shows them: the footer row,
// and its menu (Account settings, Switch dataset, Log out). The dataset picked there is kept from one
// page to the next (providers).

const initial = (letter) => <span style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>{letter}</span>;

/** @type {import('../../components/Sidebar/DatasetSwitcher').SidebarDataset[]} The datasets to switch between. */
export const datasets = [
  { key: 'default', name: 'Dataset', color: '#082f6f', logo: <img src={tenantAtp.src} width={26.9692} height={8.00005} alt="" /> },
  { key: 'demo', name: 'Demo', color: '#6d28d9', logo: initial('D') },
  { key: 'sandbox', name: 'Sandbox', color: '#0f766e', logo: initial('S') },
];

/** The Sidebar's account props: who's signed in, the current dataset, and the footer menu. */
export function useAccount() {
  const { dataset: current, setDataset } = useDataset();
  const dataset = datasets.find((d) => d.key === current) ?? datasets[0];
  return {
    tenantName: 'ATP',
    userName: 'John McGinn',
    datasetLabel: dataset.name,
    tenantColor: dataset.color,
    tenantLogo: dataset.logo,
    userMenu: {
      items: [
        { key: 'account', icon: <UserOutlined />, label: 'Account settings' },
        switchDatasetItem(datasets, dataset.key),
        { type: 'divider' },
        { key: 'logout', icon: <LogoutOutlined />, label: 'Log out', danger: true },
      ],
      onClick: ({ key }) => {
        const picked = datasetFromKey(key);
        if (picked) setDataset(picked);
      },
    },
  };
}
