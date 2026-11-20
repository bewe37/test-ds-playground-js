import {
  CodeOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  FileTextOutlined,
  FundProjectionScreenOutlined,
  HomeOutlined,
  LogoutOutlined,
  PlaySquareOutlined,
  TagOutlined,
  TrophyOutlined,
  UserOutlined,
} from '@ant-design/icons';
import Link from 'next/link';

// The app's navigation (Code-V1 Menu, 131:60197), for every page's sidebar. Items with a page link to
// it; the rest are there to show the whole menu until their pages exist.

export const navigation = [
  { key: 'home', icon: <HomeOutlined />, label: 'Home' },
  { key: 'matches', icon: <TrophyOutlined />, label: <Link href="/matches">Matches</Link> },
  { key: 'playlists', icon: <PlaySquareOutlined />, label: <Link href="/playlists">Playlists</Link> },
  { key: 'templates', icon: <FundProjectionScreenOutlined />, label: 'Templates' },
  { key: 'code-sets', icon: <CodeOutlined />, label: 'Code Sets' },
  { key: 'tags', icon: <TagOutlined />, label: <Link href="/tags">Tags</Link> },
  { key: 'file-templates', icon: <FileTextOutlined />, label: 'Templates' },
  { key: 'datasets', icon: <DatabaseOutlined />, label: <Link href="/datasets">Datasets</Link> },
];

/** The navigation item for a path: its first segment's page. */
export function navigationKey(pathname) {
  if (pathname.startsWith('/playlist')) return 'playlists';
  if (pathname.startsWith('/datasets')) return 'datasets';
  if (pathname.startsWith('/matches')) return 'matches';
  if (pathname.startsWith('/tags')) return 'tags';
  return 'home';
}

export const userMenu = {
  items: [
    { key: 'account', icon: <UserOutlined />, label: 'Account settings' },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Log out', danger: true },
  ],
};

// The signed-in tenant and person, as the Sidebar shows them.
export const account = {
  datasetLabel: 'Dataset',
  tenantName: 'ATP',
  tenantColor: '#082f6f',
  userName: 'John McGinn',
};

// The notifications the sidebar's bell starts with (Providers keeps which have been read).
export const sampleNotifications = [
  {
    id: 'n1',
    group: 'Today',
    unread: true,
    mention: true,
    from: { name: 'Jordan M' },
    message: (
      <>
        <strong>Jordan M.</strong> mentioned you on <strong>Kolisi carry, short-side press</strong>
      </>
    ),
    meta: '2m · New Playlist',
  },
  {
    id: 'n2',
    group: 'Today',
    unread: true,
    icon: <DownloadOutlined />,
    message: (
      <>
        <strong>6 files</strong> from <strong>New Playlist</strong> are ready to download
      </>
    ),
    meta: '5m · New Playlist',
  },
];
