'use client';

import { PlaylistsTable } from '../../../data/PlaylistsTable';
import { AppFrame } from '../AppFrame';

// Playlists: yours and those shared with you, searchable, as a table or as thumbnails grouped by month,
// each opening the playlist workspace. The same page shell as Datasets.
/** @param {{ defaultView?: 'table' | 'grid' }} props */
export function PlaylistsPage({ defaultView } = {}) {
  return (
    <AppFrame title="Playlists" description="Clips gathered for review, yours and those shared with you.">
      <PlaylistsTable defaultView={defaultView} />
    </AppFrame>
  );
}
