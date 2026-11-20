import { PlaylistsPage } from '../app/(code)/playlists/PlaylistsPage';

// Code: Playlists, yours and those shared with you, in the same shell as Datasets. A row opens the
// playlist workspace; its More menu shares, duplicates or deletes it.

const meta = {
  title: 'Code/Playlists',
  component: PlaylistsPage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/playlists' } } },
};
export default meta;

export const Playlists = {
  render: () => (
    <div style={{ height: '100vh' }}>
      <PlaylistsPage />
    </div>
  ),
};
