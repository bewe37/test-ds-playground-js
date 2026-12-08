import { NewMatchWizard } from './NewMatchWizard';

// Creating a match: its own page, without the app's sidebar, as creating a dataset is.

export const metadata = {
  title: 'New match',
  description: 'Start a new match: its dataset, when it’s played, its video, and its page filled in.',
};

export default function Page() {
  return <NewMatchWizard />;
}
