import { fn } from 'storybook/test';
import { CopyOutlined, DeleteOutlined, ExpandAltOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Flex, Typography } from 'antd';
import { PlaylistCard } from '../components/PlaylistCard';
import maul from './assets/clips/maul.jpg';
import referee from './assets/clips/referee.jpg';

// Prism "Playlist / Playlist card" (Figma 26440:2133): a playlist in the Playlists thumbnail view.
// The name links to the playlist and its hit area is the whole card; More opens the playlist's menu.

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
  title: 'Media/Playlist Card',
  component: PlaylistCard,
  parameters: { layout: 'padded' },
  args: {
    name: 'Defence review',
    href: '#',
    clips: 12,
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
      <PlaylistCard {...args} />
    </div>
  ),
};
export default meta;

export const Playground = {};

// Default, hovered (Play and More over a dimmed picture), and empty (no clips yet).
export const States = {
  render: (args) => (
    <Flex gap={16} wrap>
      {[
        { label: 'Default', props: {} },
        { label: 'Hovered', props: { hovered: true } },
        { label: 'Empty', props: { name: 'New Playlist', clips: 0, thumbnail: undefined, meta: 'You · Oct 22' } },
        { label: 'Shared with you', props: { name: 'Tuesday team meeting', clips: 8, thumbnail: referee.src, meta: 'Amy Clarke · Oct 13' } },
      ].map(({ label, props }) => (
        <Flex key={label} vertical gap={8} style={{ width: 305 }}>
          <Typography.Text type="secondary">{label}</Typography.Text>
          <PlaylistCard {...args} {...props} />
        </Flex>
      ))}
    </Flex>
  ),
};
