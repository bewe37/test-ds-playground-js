import { TagTypePage } from '../app/(code)/tags/[typeId]/TagTypePage';

// Code: a tag type's page (players, teams, competitions…): its tags as a list table, and its Settings as
// cards. At a settings page's width (SETTINGS_WIDTH) on both tabs, as a dataset's, a match's and a tag's
// are, so the title, tabs and Delete stay put between them. Changes are kept until Storybook reloads.

const meta = {
  title: 'Code/Tag Type',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: TagTypePage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/tags/player' } } },
  args: { typeId: 'player', tab: 'tags' },
  argTypes: {
    typeId: { control: 'select', options: ['player', 'team', 'coach', 'competition', 'camera-angle'] },
    tab: { control: 'inline-radio', options: ['tags', 'settings'] },
  },
  render: (args) => (
    <div style={{ height: '100vh' }}>
      <TagTypePage key={`${args.typeId}-${args.tab}`} {...args} />
    </div>
  ),
};
export default meta;

/** Its tags: a name, the details shown in the table, and how many matches each is in. */
export const Tags = {};

/** Its Settings: what one is called (and many), and the details kept about each. */
export const Settings = { args: { typeId: 'competition', tab: 'settings' } };
