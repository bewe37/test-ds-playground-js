import { PlaylistWorkspace } from './PlaylistWorkspace';

// A test page for the playlist workspace: the sidebar, the player (header, video and controls) and the
// playlist panel, wired together the way the app will be. Opened with ?new=1 (Create playlist on the
// Playlists page), it's a new, empty playlist, with the name and match given there.

export const metadata = {
  title: 'Playlist',
  description: 'The playlist workspace: sidebar, player and playlist panel together.',
};

export default async function PlaylistPage({ searchParams }) {
  const { new: fresh, name, match } = await searchParams;
  return <PlaylistWorkspace fresh={fresh === '1'} name={typeof name === 'string' ? name : undefined} matchId={typeof match === 'string' ? match : undefined} />;
}
