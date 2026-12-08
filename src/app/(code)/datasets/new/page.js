import { NewDatasetWizard } from './NewDatasetWizard';

// Creating a dataset: its own page, without the app's sidebar, so the steps have the room.

export const metadata = {
  title: 'New dataset',
  description: 'Set up a new dataset: its name, tag types and match properties.',
};

export default function Page() {
  return <NewDatasetWizard />;
}
