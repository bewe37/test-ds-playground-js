import { Button } from 'antd';
import { Tooltip } from '../components/Tooltip';

// Prism's Tooltip, the one the app uses: the page's one tooltip (TooltipLayer, mounted once in
// .storybook/preview.jsx as in providers.jsx), moved to whatever is hovered or focused. It has no prop to
// hold it open, so rest the pointer on a button (half a second), or Tab onto it and it shows at once.

const meta = {
  title: 'Prism/Data Display/Tooltip',
  component: Tooltip,
  parameters: { layout: 'centered' },
  args: { title: 'Tooltip text', placement: 'top' },
  argTypes: { placement: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'] } },
  render: (args) => (
    <Tooltip {...args}>
      <Button>Hover me</Button>
    </Tooltip>
  ),
};
export default meta;

export const Playground = {};

// Each side, named on its button. With no room there, it flips to the other side.
const placed = (placement, label) => ({
  args: { placement },
  render: (args) => (
    <Tooltip {...args}>
      <Button>{label}</Button>
    </Tooltip>
  ),
});

export const Top = placed('top', 'Top');
export const Bottom = placed('bottom', 'Bottom');
export const Left = placed('left', 'Left');
export const Right = placed('right', 'Right');

// A disabled button takes no pointer events, so Tooltip wraps it in a span that does: the tip says why
// it's off and what to do about it.
export const DisabledReason = {
  args: { title: 'Add a title to publish' },
  render: (args) => (
    <Tooltip {...args}>
      <Button type="primary" disabled>
        Publish
      </Button>
    </Tooltip>
  ),
};
