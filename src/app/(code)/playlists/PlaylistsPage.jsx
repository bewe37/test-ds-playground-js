'use client';

import { PlaylistsTable } from '../../../data/PlaylistsTable';
import { AppFrame } from '../AppFrame';

// Playlists: yours and those shared with you, searchable, each opening the playlist workspace. The
// same page shell as Datasets.
export function PlaylistsPage() {
  return (
    <AppFrame title="Playlists" description="Clips gathered for review, yours and those shared with you.">
      <PlaylistsTable />
    </AppFrame>
  );
}
