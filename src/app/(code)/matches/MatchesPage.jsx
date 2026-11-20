'use client';

import { MatchesTable } from '../../../data/MatchesTable';
import { AppFrame } from '../AppFrame';

// Matches: every match, searchable by name, team or round and narrowed to a date range; each opens
// in the player. The same page shell as Datasets and Playlists.
export function MatchesPage() {
  return (
    <AppFrame title="Matches" description="Every match you’ve recorded, with its teams and round.">
      <MatchesTable />
    </AppFrame>
  );
}
