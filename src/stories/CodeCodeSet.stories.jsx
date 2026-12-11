import { CodeSetEditor } from '../app/(code)/code-sets/[id]/CodeSetEditor';

// Code: a code set's page: its codes in a list beside the page, and the one picked as settings cards (Basic
// information, Details). Clip length is put away for now (SHOW_CLIP_LENGTH): codes keep the timing they
// have. A detail's row opens to edit it; its head is tinted a step quieter than the card's (Settings
// Card's itemHeaderBg). Changes are kept until Storybook reloads.

const meta = {
  title: 'Code/Code Set',
  // Code's screens are put away for now: left out of the sidebar (and still here to bring back).
  tags: ['!dev'],
  component: CodeSetEditor,
  parameters: { layout: 'fullscreen', nextjs: { appDirectory: true, navigation: { pathname: '/code-sets/cs-1' } } },
  args: { id: 'cs-1' },
  render: (args) => (
    <div style={{ height: '100vh' }}>
      <CodeSetEditor {...args} />
    </div>
  ),
};
export default meta;

/** A basketball set: its codes, the first picked. */
export const Basketball = {};

/** The rugby set the coding page uses (Attacking Actions): codes that ask how they turned out. */
export const Rugby = { args: { id: 'cs-3' } };
