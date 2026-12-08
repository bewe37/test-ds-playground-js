'use client';

import { CodeSetsTable } from '../../../data/CodeSetsTable';
import { AppFrame } from '../AppFrame';

// Code sets (Code-V1 "Code Sets", v2): every code set, searchable, in the app's shell and its table.
export function CodeSetsPage() {
  return (
    <AppFrame title="Code sets" description="Collections of event codes used to build coding templates.">
      <CodeSetsTable />
    </AppFrame>
  );
}
