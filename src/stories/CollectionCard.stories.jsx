import { fn } from 'storybook/test';
import { CopyOutlined, DeleteOutlined, ExpandAltOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Flex, Typography } from 'antd';
import { CollectionCard } from '../components/CollectionCard';
import maul from './assets/clips/maul.jpg';
import referee from './assets/clips/referee.jpg';

// Prism "Collection card" (Figma 26440:2133): a collection (here, a playlist of clips) in a grid.
// The name links to the collection and its hit area is the whole card; More opens its menu.

const menu = {
  items: [
    { key: 'open', icon: <ExpandAltOutlined />, label: 'Open' },
    { key: 'share', icon: <ShareAltOutlined />, label: 'Share' },
    { key: 'duplicate', icon: <CopyOutlined />, label: 'Duplicate' },
    { type: 'divider' },
    { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
  ],
  onClick: fn(),
};

const meta = {
  title: 'Prism/Data Display/Collection Card',
  component: CollectionCard,
  parameters: { layout: 'padded' },
  args: {
    name: 'Defence review',
    href: '#',
    count: 12,
    noun: { one: 'clip', other: 'clips' },
    thumbnail: maul.src,
    meta: 'You · Oct 14',
    menu,
    hovered: false,
  },
  argTypes: {
    thumbnail: { control: false },
    menu: { control: false },
    linkAs: { control: false },
  },
  render: (args) => (
    <div style={{ width: 305 }}>
      <CollectionCard {...args} />
    </div>
  ),
};
export default meta;

export const Playground = {};

// Default, hovered (a surface around the card, the picture dimmed), and empty (nothing in it yet).
export const States = {
  render: (args) => (
    <Flex gap={16} wrap>
      {[
        { label: 'Default', props: {} },
        { label: 'Hovered', props: { hovered: true } },
        { label: 'Empty', props: { name: 'New Playlist', count: 0, thumbnail: undefined, meta: 'You · Oct 22' } },
        { label: 'Shared with you', props: { name: 'Tuesday team meeting', count: 8, thumbnail: referee.src, meta: 'Amy Clarke · Oct 13' } },
      ].map(({ label, props }) => (
        <Flex key={label} vertical gap={8} style={{ width: 305 }}>
          <Typography.Text type="secondary">{label}</Typography.Text>
          <CollectionCard {...args} {...props} />
        </Flex>
      ))}
    </Flex>
  ),
};
