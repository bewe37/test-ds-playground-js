import { useState } from 'react';
import { fn } from 'storybook/test';
import { Flex } from 'antd';
import { ColorPicker } from '../components/ColorPicker';

// A colour from a dropdown: the trigger shows it, the grid offers a strong and a light row. The
// annotation card uses it for the drawing colour.

const meta = {
  title: 'Prism/Data Entry/Color Picker',
  component: ColorPicker,
  args: { value: '#FADB14', onChange: fn(), label: 'Colour', placement: 'bottom' },
};
export default meta;

export const Playground = {
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <Flex style={{ padding: 24 }}>
        <ColorPicker
          {...args}
          value={value}
          onChange={(color) => {
            setValue(color);
            args.onChange(color);
          }}
        />
      </Flex>
    );
  },
};
