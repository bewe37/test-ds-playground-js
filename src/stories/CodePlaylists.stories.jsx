import { PlaylistsPage } from '../app/(code)/playlists/PlaylistsPage';

// Code: Playlists, yours and those shared with you, in the same shell as Datasets, as a table or as
// thumbnails (the view switch beside Create playlist). A row or card opens the playlist workspace; its
// More menu shares, duplicates or deletes it.

const meta = {
  title: 'Code/Playlists',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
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

// Code-V1 615:27424: the same playlists as thumbnails, grouped by the month they were last edited.
export const Thumbnails = {
  render: () => (
    <div style={{ height: '100vh' }}>
      <PlaylistsPage defaultView="grid" />
    </div>
  ),
};
