import { seedDataset } from '../../../../data/datasetsSeed';
import { DatasetSettings } from './DatasetSettings';

// A dataset's Settings (Code-V1 166:19490). The datasets live in the browser for now, so the page
// itself looks the dataset up there (and says so if it's gone); the server only names the browser tab.

export async function generateMetadata({ params }) {
  const { id } = await params;
  const name = seedDataset(id)?.name ?? 'Dataset';
  return { title: `${name} settings` };
}

export default async function Page({ params }) {
  const { id } = await params;
  return <DatasetSettings id={id} />;
}
