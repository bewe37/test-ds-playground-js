import { PlaylistWorkspace } from './PlaylistWorkspace';

// A test page for the playlist workspace: the sidebar, the player (header, video and controls) and the
// playlist panel, wired together the way the app will be.

export const metadata = {
  title: 'Playlist',
  description: 'The playlist workspace: sidebar, player and playlist panel together.',
};

export default function PlaylistPage() {
  return <PlaylistWorkspace />;
}
