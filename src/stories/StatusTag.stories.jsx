import { Flex } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { StatusTag } from '../components/StatusTag';

// Prism "Status tag": a thing's state as a pill in its tone. Five tones; the words say the state, the
// colour only backs them up.

const meta = {
  title: 'Data Display/Status Tag',
  component: StatusTag,
  parameters: { layout: 'padded' },
  args: { tone: 'warning', children: 'Needs attention' },
  argTypes: { tone: { control: 'inline-radio', options: ['success', 'info', 'warning', 'error', 'neutral'] } },
};
export default meta;

export const Playground = {};

export const AllTones = {
  render: () => (
    <Flex gap="small" wrap>
      <StatusTag tone="success">Ready</StatusTag>
      <StatusTag tone="info">Exporting · 45%</StatusTag>
      <StatusTag tone="warning">Needs attention</StatusTag>
      <StatusTag tone="error">2 failed</StatusTag>
      <StatusTag tone="neutral">Expired</StatusTag>
    </Flex>
  ),
};

export const WithIcon = {
  render: () => (
    <StatusTag tone="info" icon={<LoadingOutlined />}>
      Exporting · 45%
    </StatusTag>
  ),
};
