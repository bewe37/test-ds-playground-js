'use client';

import { DatasetsTable } from '../../../data/DatasetsTable';
import { AppFrame } from '../AppFrame';

// Datasets (Code-V1 166:19176): every dataset, searchable, each opening its Settings.
export function DatasetsPage() {
  return (
    <AppFrame title="Datasets" description="Manage datasets used across sessions, including their sport type, tag structure, and configuration.">
      <DatasetsTable />
    </AppFrame>
  );
}
