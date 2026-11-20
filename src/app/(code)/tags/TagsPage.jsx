'use client';

import { TagsTable } from '../../../data/TagsTable';
import { AppFrame } from '../AppFrame';

// Tags: the tag types, searchable, each with how many tags it has; renamed or deleted from a row's
// More menu. The same page shell as Datasets, Playlists and Matches.
export function TagsPage() {
  return (
    <AppFrame title="Tags" description="The kinds of tag coders use, and how many of each there are.">
      <TagsTable />
    </AppFrame>
  );
}
