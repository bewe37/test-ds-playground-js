import { DatasetSettings } from '../app/(code)/datasets/[id]/DatasetSettings';

// Code: a dataset's Settings (Code-V1 166:19490), one card per part of it. Changes are kept as
// they're made (until Storybook reloads).

const meta = {
  title: 'Code/Dataset Settings',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: DatasetSettings,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/datasets/atp-tour-2026' } } },
  args: { id: 'atp-tour-2026' },
};
export default meta;

export const Settings = {
  render: (args) => (
    <div style={{ height: '100vh' }}>
      <DatasetSettings {...args} />
    </div>
  ),
};

// A dataset that isn't there (deleted, or a wrong link).
export const NotFound = { ...Settings, args: { id: 'no-such-dataset' } };
