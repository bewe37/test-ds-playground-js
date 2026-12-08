'use client';

import { KEEP_DAYS } from '../../../data/files';
import { FilesTable } from '../../../data/FilesTable';
import { AppFrame } from '../AppFrame';

// Files: the exports made from playlists, yours and those shared with you, each with its files to
// download until they expire. The same page shell as Playlists.
/** @param {{ openId?: string }} props The export to open, from a link. */
export function FilesPage({ openId } = {}) {
  return (
    <AppFrame title="Files" description={`Clips exported from playlists, ready to download for ${KEEP_DAYS} days.`}>
      <FilesTable openId={openId} />
    </AppFrame>
  );
}
