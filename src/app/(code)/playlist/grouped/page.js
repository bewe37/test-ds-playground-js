import { PlaylistWorkspace } from '../PlaylistWorkspace';

// A layout idea (Figma Code-V1, "Playlist Shell V2"): the same workspace, with the sidebar, the playlist
// panel and the player each on its own rounded panel, set apart on the shell. Only the page's CSS
// differs (see playlist.css); the components are the same.

export const metadata = {
  title: 'Playlist (grouped)',
  description: 'The playlist workspace with its sidebar, panel and player grouped as separate panels.',
};

export default function GroupedPlaylistPage() {
  return <PlaylistWorkspace layout="grouped" />;
}
