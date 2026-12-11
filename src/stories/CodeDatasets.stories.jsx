import { DatasetsPage } from '../app/(code)/datasets/DatasetsPage';

// Code, the app being redesigned: its pages as the app shows them, apart from the design system's
// own stories. Datasets (Code-V1 166:19176): search, Add New Dataset, and the table that loads more
// as it's scrolled; a row opens its Settings.

const meta = {
  title: 'Code/Datasets',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: DatasetsPage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/datasets' } } },
};
export default meta;

export const Datasets = {
  render: () => (
    <div style={{ height: '100vh' }}>
      <DatasetsPage />
    </div>
  ),
};
