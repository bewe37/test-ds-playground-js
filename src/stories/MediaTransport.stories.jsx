import { useState } from 'react';
import { fn } from 'storybook/test';
import { Flex, Typography, theme as antdTheme } from 'antd';
import { Transport } from '../components/Transport';
import { formatTime } from '../components/time';

// Prism "Player / Transport" on its own: −10s, −1s, a frame back, Play/Pause, a frame on, +1s, +10s.
// It reports presses (onPlayPause, onSkip, onStep); the app moves the video and owns the keys.

const meta = {
  title: 'Prism/Media/Transport',
  component: Transport,
  parameters: { layout: 'centered' },
  args: { onSkip: fn(), onStep: fn(), onPlayPause: fn(), secondSteps: true, disabled: false },
};
export default meta;

function Surface({ caption, children }) {
  const { token } = antdTheme.useToken();
  return (
    <Flex vertical gap={8} align="center">
      <div style={{ padding: '8px 16px', background: token.colorBgLayout, borderRadius: token.borderRadius }}>{children}</div>
      {caption && <Typography.Text type="secondary">{caption}</Typography.Text>}
    </Flex>
  );
}

// Wired to a clock, as an app would: Play runs it, the skips and frame steps move it.
export const Playground = {
  render: function PlaygroundStory(args) {
    const [playing, setPlaying] = useState(false);
    const [time, setTime] = useState(2387);
    return (
      <Surface
        caption={
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatTime(time)} · {playing ? 'playing' : 'paused'}
          </span>
        }
      >
        <Transport
          {...args}
          playing={playing}
          onPlayPause={() => {
            setPlaying((p) => !p);
            args.onPlayPause();
          }}
          onSkip={(s) => {
            setTime((t) => Math.max(0, t + s));
            args.onSkip(s);
          }}
          onStep={(d) => {
            setPlaying(false);
            args.onStep(d);
          }}
        />
      </Surface>
    );
  },
};

// What it shows with what it's given.
export const AllVariants = {
  render: (args) => (
    <Flex vertical gap={24}>
      <Surface caption="Everything: skips, second steps and frame steps">
        <Transport {...args} playing={false} />
      </Surface>
      <Surface caption="Playing">
        <Transport {...args} playing />
      </Surface>
      <Surface caption="Short of room: no second steps">
        <Transport {...args} playing={false} secondSteps={false} />
      </Surface>
      <Surface caption="No frame steps (no onStep)">
        <Transport {...args} playing={false} onStep={undefined} />
      </Surface>
      <Surface caption="Play only (no onSkip, no onStep)">
        <Transport onPlayPause={args.onPlayPause} playing={false} />
      </Surface>
      <Surface caption="Play off, with the reason in its tooltip">
        <Transport {...args} playing={false} disabled disabledReason="Post or discard the annotation to play" />
      </Surface>
    </Flex>
  ),
};
