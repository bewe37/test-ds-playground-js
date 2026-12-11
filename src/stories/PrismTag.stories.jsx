import { Flex } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { Tag } from '../components/Tag';

// Prism "Tag": filled for a thing's state, outlined for what it is. Five tones; the words say the state, the
// colour only backs them up.

const meta = {
  title: 'Prism/Data Display/Tag',
  component: Tag,
  parameters: { layout: 'padded' },
  args: { tone: 'warning', children: 'Needs attention' },
  argTypes: { variant: { control: 'inline-radio', options: ['filled', 'outlined'] }, tone: { control: 'inline-radio', options: ['success', 'info', 'warning', 'error', 'neutral'] } },
};
export default meta;

export const Playground = {};

export const AllTones = {
  render: () => (
    <Flex gap="small" wrap>
      <Tag tone="success">Ready</Tag>
      <Tag tone="info">Exporting · 45%</Tag>
      <Tag tone="warning">Needs attention</Tag>
      <Tag tone="error">2 failed</Tag>
      <Tag tone="neutral">Expired</Tag>
    </Flex>
  ),
};

export const WithIcon = {
  render: () => (
    <Tag tone="info" icon={<LoadingOutlined />}>
      Exporting · 45%
    </Tag>
  ),
};

// Outlined: what something is (a team, a type), in the theme's greys. A row of tags is spaced by a gap.
export const Outlined = {
  render: () => (
    <Flex gap={4} wrap>
      <Tag variant="outlined">Springboks</Tag>
      <Tag variant="outlined">All Blacks</Tag>
      <Tag variant="outlined">Event</Tag>
    </Flex>
  ),
};
