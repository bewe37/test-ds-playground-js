'use client';

import { CaretRightFilled } from '@ant-design/icons';
import { Button } from 'antd';
import { PauseIcon, StepBackIcon, StepForwardIcon } from '../icons/MediaIcons';
import { KeyboardShortcut } from '../KeyboardShortcut';
import { Tooltip } from '../Tooltip';
import './Transport.css';

// Prism "Player / Transport": the playback buttons, centred on Play. −10s and +10s either side, then
// −1s and +1s (dropped where room is short), then a frame back and on beside Play. It only reports
// presses: the app (or PlayerControls) moves the video, and owns the keys the labels name.

const tip = (title, keys) => <KeyboardShortcut keys={keys}>{title}</KeyboardShortcut>;

/**
 * @param {object} props
 * @param {boolean} props.playing Shows Pause rather than Play.
 * @param {() => void} props.onPlayPause
 * @param {(seconds: number) => void} [props.onSkip] Shows the skips: −10s, −1s, +1s and +10s, by these seconds.
 * @param {(direction: -1 | 1) => void} [props.onStep] Shows a frame back and on.
 * @param {boolean} [props.secondSteps] Shows −1s and +1s (with onSkip). On by default; turn off where room is short.
 * @param {boolean} [props.disabled] Play is off.
 * @param {string} [props.disabledReason] Play's tooltip while it's off, e.g. what to finish first.
 * @param {string} [props.className]
 * @param {import('react').CSSProperties} [props.style]
 */
export function Transport({ playing, onPlayPause, onSkip, onStep, secondSteps = true, disabled = false, disabledReason, className, style }) {
  const skip = (seconds, label, keys) =>
    onSkip && (
      <Button type="text" aria-label={label} aria-keyshortcuts={keys} onClick={() => onSkip(seconds)}>
        {seconds < 0 ? `−${-seconds}s` : `+${seconds}s`}
      </Button>
    );
  const step = (direction) =>
    onStep && (
      <Tooltip title={tip(direction < 0 ? 'Previous frame' : 'Next frame', direction < 0 ? ',' : '.')}>
        <Button
          type="text"
          icon={direction < 0 ? <StepBackIcon /> : <StepForwardIcon />}
          aria-label={direction < 0 ? 'Previous frame' : 'Next frame'}
          aria-keyshortcuts={direction < 0 ? ',' : '.'}
          onClick={() => onStep(direction)}
        />
      </Tooltip>
    );

  return (
    <div className={['player-transport', className].filter(Boolean).join(' ')} role="group" aria-label="Playback" style={style}>
      {skip(-10, 'Back 10 seconds', 'Shift+ArrowLeft')}
      {secondSteps && skip(-1, 'Back 1 second', 'ArrowLeft')}
      {step(-1)}
      <Tooltip title={disabled && disabledReason ? disabledReason : tip(playing ? 'Pause' : 'Play', 'Space')}>
        <Button
          type="primary"
          shape="circle"
          size="large"
          className="player-play"
          icon={playing ? <PauseIcon /> : <CaretRightFilled />}
          aria-label={playing ? 'Pause' : 'Play'}
          aria-keyshortcuts="Space"
          disabled={disabled}
          onClick={onPlayPause}
        />
      </Tooltip>
      {step(1)}
      {secondSteps && skip(1, 'Forward 1 second', 'ArrowRight')}
      {skip(10, 'Forward 10 seconds', 'Shift+ArrowRight')}
    </div>
  );
}
