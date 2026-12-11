import {
  BarChartOutlined,
  ClusterOutlined,
  FolderOutlined,
  CodeOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  HomeOutlined,
  PlaySquareOutlined,
  QuestionCircleOutlined,
  TagOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import Link from 'next/link';

// The app's navigation (Code-V1 Menu, 131:60197), for every page's sidebar. Items with a page link to
// it; the rest are there to show the whole menu until their pages exist.

export const navigation = [
  { key: 'home', icon: <HomeOutlined />, label: <Link href="/">Home</Link> },
  { key: 'matches', icon: <TrophyOutlined />, label: <Link href="/matches">Matches</Link> },
  { key: 'playlists', icon: <PlaySquareOutlined />, label: <Link href="/playlists">Playlists</Link> },
  { key: 'code-sets', icon: <CodeOutlined />, label: <Link href="/code-sets">Code Sets</Link> },
  { key: 'tags', icon: <TagOutlined />, label: <Link href="/tags">Tags</Link> },
  { key: 'datasets', icon: <DatabaseOutlined />, label: <Link href="/datasets">Datasets</Link> },
  { key: 'reports', icon: <BarChartOutlined />, label: 'Reports' },
  { key: 'files', icon: <FolderOutlined />, label: <Link href="/files">Files</Link> },
  { key: 'tenant-groups', icon: <ClusterOutlined />, label: 'Tenant groups' },
];

/** Where Help goes: the help and information site, outside the app. A placeholder until it's settled. */
export const helpUrl = 'https://help.example.com';

/** Kept above the footer: Help, which opens the help site in a new tab. */
export const bottomNavigation = [
  {
    key: 'help',
    icon: <QuestionCircleOutlined />,
    label: (
      <a href={helpUrl} target="_blank" rel="noopener noreferrer">
        Help
      </a>
    ),
  },
];

/** The navigation item for a path: its first segment's page. */
export function navigationKey(pathname) {
  if (pathname.startsWith('/playlist')) return 'playlists';
  if (pathname.startsWith('/datasets')) return 'datasets';
  // A match's coding page is under Matches.
  if (pathname.startsWith('/matches') || pathname.startsWith('/coding')) return 'matches';
  if (pathname.startsWith('/tags')) return 'tags';
  if (pathname.startsWith('/code-sets')) return 'code-sets';
  if (pathname.startsWith('/files')) return 'files';
  return 'home';
}

// The notifications the sidebar's bell starts with (Providers keeps which have been read). One with an
// `href` goes there when it's opened.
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
    href: '/files?export=x0',
    message: (
      <>
        <strong>6 files</strong> from <strong>New Playlist</strong> are ready to download
      </>
    ),
    meta: '5m · New Playlist',
  },
];
