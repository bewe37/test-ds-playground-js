import { fn } from 'storybook/test';
import { Flex, Typography, theme as antdTheme } from 'antd';
import { Annotator } from '../components/Player';
import maul from './assets/clips/maul.jpg';
import scrum from './assets/clips/scrum.jpg';
import breakdown from './assets/clips/breakdown.jpg';
import lineout from './assets/clips/lineout.jpg';

// Prism "Player / Annotation card" (Figma 26408:1293) in annotation mode, over a paused frame. Draw
// on the frame (P A L O R T pick a tool, 1–4 a colour, Shift keeps lines to 45° and shapes round),
// write a note or record one, set the hold, and Post. The Playground and Clip workspace stories in
// Player Controls open it on the real video with C.

const meta = {
  title: 'Prism/Media/Annotation Card',
  component: Annotator,
  parameters: { layout: 'fullscreen' },
  args: { onPost: fn(), onDiscard: fn(), user: { name: 'Bryan Winata' }, time: '0:05' },
};
export default meta;

// A 16:9 frame (the stills are 16:9) with the annotator over it, as the video would have it.
function Frame({ image, height = 540, children }) {
  return (
    <div style={{ position: 'relative', width: (height * 16) / 9, maxWidth: '100%', height, background: '#000', overflow: 'hidden', borderRadius: 8 }}>
      <img src={image.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
      {children}
    </div>
  );
}

// Already drawn: a ring around the carrier and an arrow to the 12, as in the Figma frames.
const sampleShapes = [
  { id: 's1', tool: 'ellipse', color: '#FADB14', from: [380, 250], to: [620, 560] },
  { id: 's2', tool: 'arrow', color: '#FADB14', from: [620, 520], to: [1020, 700] },
];

// A short voice note, its levels as the recorder would have drawn them.
// No sound behind it, so Play does nothing here.
const sampleVoice = {
  url: undefined,
  duration: 7.2,
  levels: Array.from({ length: 90 }, (_, i) => Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 0.9 + 0.08),
};

const longNote =
  "Watch the 12 — he's set before the ruck even forms, and that's what lets them shoot up on the short side. Kolisi carries into contact with the 6 still on the ground, so there's nobody to fold around. If we hold the 10 in the pocket for one more phase the 13 has a two-on-one outside. Same picture at 41:25 and again at 55:13, where we do get it right.";

export const Playground = {
  render: (args) => (
    <Flex style={{ padding: 24 }}>
      <Frame image={maul} height={620}>
        <Annotator {...args} defaultShapes={sampleShapes} />
      </Frame>
    </Flex>
  ),
};

const states = [
  { label: 'Typing', image: maul, props: { defaultShapes: sampleShapes, defaultText: "Watch the 12 — he's set before the ruck even forms." } },
  { label: 'Voice note', image: scrum, props: { defaultShapes: sampleShapes, defaultVoice: sampleVoice } },
  { label: 'Long note', image: breakdown, props: { defaultShapes: sampleShapes, defaultText: longNote } },
  { label: 'Empty (Post off until there’s a drawing or a note)', image: lineout, props: {} },
  { label: 'Narrow video (the actions wrap)', image: maul, height: 300, props: { defaultText: 'Second defender commits too early.' } },
];

export const AllStates = {
  render: function Render(args) {
    const { token } = antdTheme.useToken();
    return (
      <Flex vertical gap="large" style={{ padding: token.padding }}>
        {states.map(({ label, image, height, props }) => (
          <Flex key={label} vertical gap="small" data-state={label}>
            <Typography.Text type="secondary">{label}</Typography.Text>
            <Frame image={image} height={height}>
              <Annotator {...args} {...props} shortcuts={false} autoFocus={false} />
            </Frame>
          </Flex>
        ))}
      </Flex>
    );
  },
};
