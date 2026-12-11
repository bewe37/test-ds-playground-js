'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpOutlined, AudioOutlined, BorderOutlined, DeleteOutlined, PushpinOutlined, SmileOutlined } from '@ant-design/icons';
import { Avatar, Button, Input, theme as antdTheme } from 'antd';
import { KeyboardShortcut } from '../KeyboardShortcut';
import { Tooltip } from '../Tooltip';
import { avatarColor, formatTime, initials } from './labels';
import { useCanRecord, useRecorder, VoicePlayer, Waveform } from './VoiceNote';

// Prism "Playlist / Composer" (Figma 26219:417): Empty, Focused and Filled, then Recording and Voice
// note, each Pinned or not. A comment is pinned to the moment the video is at (the green chip, on by
// default); turned off, it's about the whole clip. Enter sends a written comment, Shift+Enter starts a
// new line. The microphone records a voice note instead: Stop keeps it to play back before sending,
// Discard (or Esc) throws it away.

/**
 * @param {object} props
 * @param {{ name: string, avatar?: string }} props.user Who's writing.
 * @param {string} [props.currentTime] Where the video is, e.g. "0:24": what a pinned comment points to.
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {(comment: { text?: string, voice?: import('./VoiceNote').VoiceClip, time?: string }) => void} props.onSend
 * @param {import('react').Ref<HTMLTextAreaElement>} [props.inputRef]
 */
export function Composer({ user, currentTime, value, onChange, onSend, inputRef }) {
  const { token } = antdTheme.useToken();
  const [pinned, setPinned] = useState(true);
  const canRecord = useCanRecord();
  const recorder = useRecorder();
  // A recorded voice note, waiting to be sent or thrown away.
  const [voice, setVoice] = useState(null);
  const mode = recorder.state === 'recording' ? 'recording' : voice ? 'voice' : 'text';
  const stopRef = useRef(null);
  const sendRef = useRef(null);
  const text = value.trim();
  const canPin = Boolean(currentTime);
  const time = pinned && canPin ? currentTime : undefined;
  const small = { fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM, fontWeight: token.fontWeightNormal };

  // Focus follows the step: Stop while recording, Send once it's recorded, the text box after. The
  // button it was on goes with the step, so it's moved once the new one is there.
  const focusAfter = useRef(null);
  const focusNext = (ref) => {
    focusAfter.current = ref;
  };
  useEffect(() => {
    focusAfter.current?.current?.focus();
    focusAfter.current = null;
  }, [mode]);

  const send = () => {
    if (mode === 'voice') {
      // The app has the recording now (and its URL), so it isn't revoked here.
      onSend({ voice, time });
      setVoice(null);
      focusNext(inputRef);
      return;
    }
    if (!text) return;
    onSend({ text, time });
    onChange('');
  };

  const record = async () => {
    // Set first: the recording state can render before start() resolves.
    focusNext(stopRef);
    if (!(await recorder.start())) focusAfter.current = null;
  };

  const stop = async () => {
    setVoice(await recorder.stop());
    focusNext(sendRef);
  };

  const discard = () => {
    if (mode === 'recording') recorder.discard();
    if (voice) URL.revokeObjectURL(voice.url);
    setVoice(null);
    focusNext(inputRef);
  };

  return (
    <div className="playlist-composer" style={{ gap: token.marginSM }}>
      <Avatar
        src={user.avatar}
        aria-hidden
        style={{
          flexShrink: 0,
          fontSize: token.fontSizeSM,
          lineHeight: token.lineHeightSM,
          ...(user.avatar ? null : { backgroundColor: avatarColor(token, user.name), color: token.colorWhite }),
        }}
      >
        {initials(user.name)}
      </Avatar>
      {/* Figma: 8px 8px 8px 12px around the field, 8px between the content and the toolbar. While a
          voice note is recording or waiting, the field stays lifted, as if focused. */}
      <div
        className="playlist-composer-field"
        data-active={mode !== 'text' || undefined}
        onKeyDown={(e) => {
          if (e.key !== 'Escape' || mode === 'text') return;
          // Esc throws the voice note away, rather than leaving the clip.
          e.preventDefault();
          discard();
        }}
        style={{
          gap: token.marginXS,
          padding: `${token.paddingXS}px ${token.paddingXS}px ${token.paddingXS}px ${token.marginSM}px`,
          borderRadius: token.borderRadius,
        }}
      >
        {mode === 'text' && (
          <Input.TextArea
            ref={inputRef}
            variant="borderless"
            autoSize={{ minRows: 1, maxRows: 6 }}
            placeholder="Add a comment…"
            aria-label="Add a comment"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              send();
            }}
            // 1px above and below the 22px line: 24px, the voice note row's height (its play button's),
            // so the composer keeps its height switching between them.
            style={{ padding: '1px 0', fontSize: token.fontSize, lineHeight: token.lineHeight }}
          />
        )}
        {mode === 'recording' && (
          <div className="playlist-voice" role="group" aria-label="Recording a voice note" style={{ gap: token.marginXS }}>
            <span className="playlist-voice-dot" aria-hidden />
            <span className="playlist-voice-time" style={{ ...small, color: token.colorText }} aria-hidden>
              {formatTime(recorder.elapsed)}
            </span>
            <Waveform levels={recorder.levels} live />
          </div>
        )}
        {mode === 'voice' && <VoicePlayer voice={voice} />}

        <div className="playlist-composer-toolbar" style={{ gap: token.marginXXS }}>
          {canPin && (
            <button
              type="button"
              className="playlist-pin-chip"
              aria-pressed={pinned}
              onClick={() => setPinned((on) => !on)}
              style={{ ...small, gap: token.marginXXS, paddingInline: token.paddingXS }}
            >
              <PushpinOutlined aria-hidden style={{ fontSize: token.fontSizeSM }} />
              Pin at {currentTime}
            </button>
          )}
          {recorder.error && (
            <span role="alert" style={{ ...small, color: token.colorError }}>
              {recorder.error}
            </span>
          )}
          <span style={{ flex: 1 }} />
          {mode === 'text' ? (
            <>
              <Tooltip title="Add emoji">
                <Button type="text" size="small" icon={<SmileOutlined />} aria-label="Add emoji" onClick={() => onChange(`${value}😃`)} />
              </Tooltip>
              {canRecord && (
                <Tooltip title="Record a voice note">
                  <Button type="text" size="small" icon={<AudioOutlined />} aria-label="Record a voice note" onClick={record} />
                </Tooltip>
              )}
              <Tooltip title={<KeyboardShortcut keys="Enter">Send</KeyboardShortcut>}>
                <Button type="primary" size="small" icon={<ArrowUpOutlined />} aria-label="Send comment" disabled={!text} onClick={send} />
              </Tooltip>
            </>
          ) : (
            <>
              <Tooltip title="Discard">
                <Button type="text" size="small" icon={<DeleteOutlined />} aria-label="Discard voice note" onClick={discard} />
              </Tooltip>
              {mode === 'recording' ? (
                <Tooltip title="Stop recording">
                  <Button ref={stopRef} type="primary" size="small" icon={<BorderOutlined />} aria-label="Stop recording" onClick={stop} />
                </Tooltip>
              ) : (
                <Tooltip title="Send">
                  <Button ref={sendRef} type="primary" size="small" icon={<ArrowUpOutlined />} aria-label="Send voice note" onClick={send} />
                </Tooltip>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
