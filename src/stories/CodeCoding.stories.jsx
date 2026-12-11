import { CodingPage } from '../app/(code)/coding/[matchId]/CodingPage';

// Code: a match's coding page (Code-V1 Coding page). Its blocks on the template's pages, each a block with a
// tinted header (Coding Block's headerBg, a step stronger in Edit: headerArrangingBg), the player bar
// under them. Code with the keys (1–0), tag with Z and X or a click, and Enter to be done with the event.
// Edit arranges the blocks; a block's chevron opens its settings, where Shows changes what it is. An empty
// page (+ beside the tabs) offers the kinds of block as cards. Changes are kept until Storybook reloads.

const meta = {
  title: 'Code/Coding',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: CodingPage,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/coding/m1' } } },
  args: { matchId: 'm1' },
  render: (args) => (
    <div style={{ height: '100vh' }}>
      <CodingPage {...args} />
    </div>
  ),
};
export default meta;

/** A match with events already coded (some with guesses from the next event, in grey with a tooltip saying so). */
export const Coding = {};
