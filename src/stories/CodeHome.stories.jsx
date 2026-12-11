import { HomePage } from '../app/(code)/HomePage';

// Code: Home (Code-V1 725:1555), in each of the layouts being compared (HomeLayout in HomePage).

const meta = {
  title: 'Code/Home',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: HomePage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/' } } },
  argTypes: {
    layout: { control: 'inline-radio', options: ['focus', 'split', 'spotlight'] },
    card: { control: 'inline-radio', options: ['compact', 'stats', 'banner'] },
  },
  render: (args) => (
    <div style={{ height: '100vh' }}>
      <HomePage {...args} />
    </div>
  ),
};
export default meta;

/** One column: the match to continue across the top, then the matches, then the playlists in a row. */
export const Focus = { args: { layout: 'focus' } };

/** The match to continue and the matches in a main column; the playlists as a list in a rail beside them. */
export const Split = { args: { layout: 'split' } };

/** The match to continue as a tall card beside the matches; the playlists in a row under both. */
export const Spotlight = { args: { layout: 'spotlight' } };
