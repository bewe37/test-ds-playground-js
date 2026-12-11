import { useState } from 'react';
import { fn } from 'storybook/test';
import { DeleteOutlined, EditOutlined, ExpandAltOutlined } from '@ant-design/icons';
import { Flex, Typography, theme as antdTheme } from 'antd';
import { MediaCard } from '../components/MediaCard';
import breakdown from './assets/clips/breakdown.jpg';
import lineout from './assets/clips/lineout.jpg';
import maul from './assets/clips/maul.jpg';
import referee from './assets/clips/referee.jpg';
import scrum from './assets/clips/scrum.jpg';
import stadium from './assets/clips/stadium.jpg';

// Prism "Media card" for any list or grid of media (here, match clips). Every part but the title is
// optional: the checkbox (onSelectedChange), its number (index), the drag handle (draggable), the
// people (people) and More (menu). In a row, for a list, or stacked, for a grid.

const people = {
  amy: { name: 'Amy Clarke' },
  jm: { name: 'John McGinn' },
  sk: { name: 'Siya Kolisi' },
  rp: { name: 'Rassie Pienaar' },
};

const menu = {
  items: [
    { key: 'open', icon: <ExpandAltOutlined />, label: 'Open clip' },
    { key: 'rename', icon: <EditOutlined />, label: 'Rename' },
    { type: 'divider' },
    { key: 'delete', icon: <DeleteOutlined />, label: 'Delete', danger: true },
  ],
  onClick: fn(),
};

const meta = {
  title: 'Prism/Data Display/Media Card',
  component: MediaCard,
  parameters: { layout: 'padded' },
  args: {
    title: 'Kolisi carry, short-side press',
    thumbnail: stadium.src,
    duration: '0:22',
    details: ['Springboks vs New Zealand', '39:47 · 1st half'],
    layout: 'row',
    index: 3,
    playing: false,
    selected: false,
    draggable: true,
    hovered: false,
    people: [people.amy, people.jm, people.sk, people.rp],
    peopleLabel: 'Comments from Amy Clarke, John McGinn, Siya Kolisi, Rassie Pienaar',
    menu,
    onClick: fn(),
    onSelectedChange: fn(),
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['row', 'stacked'] },
    thumbnail: { control: false },
    menu: { control: false },
    people: { control: false },
    as: { control: false },
  },
};
export default meta;

const clips = [
  { id: 'c1', title: 'Kick-off receipt', thumbnail: referee.src, duration: '0:10', time: '0:12 · 1st half', people: [people.amy, people.jm] },
  { id: 'c2', title: 'Lineout steal', thumbnail: lineout.src, duration: '0:14', time: '12:05 · 1st half', people: [people.sk] },
  { id: 'c3', title: 'Kolisi carry, short-side press', thumbnail: stadium.src, duration: '0:22', time: '39:47 · 1st half', people: Object.values(people) },
  { id: 'c4', title: 'Scrum penalty', thumbnail: scrum.src, duration: '0:09', time: '41:25 · 2nd half', people: [] },
  { id: 'c5', title: 'Breakdown turnover', thumbnail: breakdown.src, duration: '0:12', time: '44:09 · 2nd half', people: [people.rp] },
  { id: 'c6', title: 'Maul try', thumbnail: maul.src, duration: '0:31', time: '61:47 · 2nd half', people: [people.jm, people.sk] },
];

// On the panel's surface, at the playlist's width.
function Surface({ width = 440, children }) {
  const { token } = antdTheme.useToken();
  return (
    <div style={{ width, maxWidth: '100%', padding: token.paddingXS, background: token.colorBgContainer, borderRadius: token.borderRadiusLG }}>{children}</div>
  );
}

const Label = ({ children }) => (
  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
    {children}
  </Typography.Text>
);

// Every prop live: tick it, hover it, play it.
export const Playground = {
  render: function PlaygroundStory(args) {
    const [selected, setSelected] = useState(args.selected);
    return (
      <Surface width={args.layout === 'stacked' ? 280 : 440}>
        <MediaCard
          {...args}
          selected={selected}
          onSelectedChange={(next, shift) => {
            setSelected(next);
            args.onSelectedChange(next, shift);
          }}
        />
      </Surface>
    );
  },
};

// Each state, labelled. `hovered` shows the hover look without a pointer.
const rowStates = [
  ['Default', {}],
  ['Hovered', { hovered: true, draggable: false }],
  ['Hovered, draggable: the handle replaces the number', { hovered: true }],
  ['Playing', { playing: true }],
  ['Selected', { selected: true }],
  ['Selected and playing', { selected: true, playing: true }],
  ['Without people (narrow panels drop them too)', { people: [] }],
  ['No thumbnail yet', { thumbnail: undefined, title: 'Untitled clip', details: ['80:02 · 2nd half'] }],
  ['A long title', { title: 'Final-minute lineout, maul and the drive that set up the winning penalty' }],
  ['Just the card: no checkbox, number, handle or menu', { onSelectedChange: undefined, index: undefined, draggable: false, menu: undefined, people: [] }],
];

export const States = {
  render: (args) => (
    <Flex gap={48} wrap align="flex-start">
      <Flex vertical gap={12}>
        <Typography.Title level={5} style={{ margin: 0 }}>
          Row
        </Typography.Title>
        {rowStates.map(([label, props]) => (
          <Flex key={label} vertical gap={4}>
            <Label>{label}</Label>
            <Surface>
              <MediaCard {...args} {...props} />
            </Surface>
          </Flex>
        ))}
      </Flex>
      <Flex vertical gap={12}>
        <Typography.Title level={5} style={{ margin: 0 }}>
          Stacked
        </Typography.Title>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 240px)', gap: 16 }}>
          {[
            ['Default', {}],
            ['Hovered: checkbox and handle over the picture', { hovered: true }],
            ['Selected', { selected: true }],
            ['Playing', { playing: true }],
          ].map(([label, props]) => (
            <Flex key={label} vertical gap={4}>
              <Label>{label}</Label>
              <MediaCard {...args} layout="stacked" details={['39:47 · 1st half']} {...props} />
            </Flex>
          ))}
        </div>
      </Flex>
    </Flex>
  ),
};

// A working list and grid: tick (Shift for a range is the app's to handle), play, open More.
export const InAListAndGrid = {
  render: function ListStory(args) {
    const [selected, setSelected] = useState(['c2']);
    const [playing, setPlaying] = useState('c3');
    const toggle = (id) => (on) => setSelected((all) => (on ? [...all, id] : all.filter((x) => x !== id)));
    const card = (clip, i, layout) => (
      <MediaCard
        key={clip.id}
        layout={layout}
        title={clip.title}
        thumbnail={clip.thumbnail}
        duration={clip.duration}
        details={layout === 'row' ? ['Springboks vs New Zealand', clip.time] : [clip.time]}
        index={i + 1}
        playing={playing === clip.id}
        selected={selected.includes(clip.id)}
        onSelectedChange={toggle(clip.id)}
        draggable={layout === 'row'}
        people={clip.people}
        menu={menu}
        onClick={() => {
          setPlaying(clip.id);
          args.onClick();
        }}
      />
    );
    return (
      <Flex vertical gap={24}>
        <Label>List</Label>
        <Surface>
          <Flex vertical gap={2}>
            {clips.map((clip, i) => card(clip, i, 'row'))}
          </Flex>
        </Surface>
        <Label>Grid</Label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, maxWidth: 960 }}>
          {clips.map((clip, i) => card(clip, i, 'stacked'))}
        </div>
      </Flex>
    );
  },
};
