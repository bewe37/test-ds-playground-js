'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CaretRightFilled } from '@ant-design/icons';
import { Button, theme as antdTheme } from 'antd';
import { PauseIcon } from '../icons/MediaIcons';
import { Tooltip } from '../Tooltip';
import { formatTime } from './labels';
import './VoiceNote.css';

// Voice notes for clip comments, as Prism's "Playlist / Composer" State=Recording and Voice note show
// them: a recorder (the microphone's level drawn as a waveform while it records), and a player (Play,
// the waveform with what's played darker, and the length), used in the composer and in comments.

/**
 * @typedef {object} VoiceClip
 * @property {string} url Where it plays from: a blob: URL from the recorder, or the app's.
 * @property {Blob} [blob] The recording, for the app to upload.
 * @property {number} duration In seconds.
 * @property {number[]} levels Loudness over time, 0–1, for the waveform.
 */

// How often the recorder samples the microphone's level: one waveform bar each.
const SAMPLE_MS = 80;
// A bar is 2px wide with 2px after it (Figma's waveform).
const BAR_PITCH = 4;

const noop = () => () => {};

// Whether this browser can record: false on the server, and where there's no microphone API.
export function useCanRecord() {
  return useSyncExternalStore(
    noop,
    () => Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder),
    () => false,
  );
}

// Records from the microphone. `levels` grows while it records; stopping gives the voice clip.
export function useRecorder() {
  const [state, setState] = useState('idle');
  const [levels, setLevels] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState(null);
  const session = useRef(null);

  const release = () => {
    const s = session.current;
    if (!s) return;
    clearInterval(s.timer);
    s.stream.getTracks().forEach((track) => track.stop());
    s.audio.close();
    session.current = null;
  };

  // Ask for the microphone and start. Resolves false if it can't (no permission, no device).
  const start = useCallback(async () => {
    setError(null);
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError('Microphone not available');
      return false;
    }
    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    analyser.fftSize = 512;
    audio.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    const startedAt = performance.now();
    const recorded = [];
    const timer = setInterval(() => {
      // The level as RMS of the waveform, eased up so quiet speech still draws.
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
      recorded.push(Math.min(1, Math.sqrt(sum / samples.length) * 4));
      setLevels([...recorded]);
      setElapsed((performance.now() - startedAt) / 1000);
    }, SAMPLE_MS);
    session.current = { stream, audio, recorder, chunks, timer, startedAt, recorded };
    recorder.start();
    setLevels([]);
    setElapsed(0);
    setState('recording');
    return true;
  }, []);

  // Stop and keep it: resolves with the voice clip.
  const stop = useCallback(
    () =>
      new Promise((resolve) => {
        const s = session.current;
        if (!s) return resolve(null);
        const duration = (performance.now() - s.startedAt) / 1000;
        s.recorder.onstop = () => {
          const blob = new Blob(s.chunks, { type: s.recorder.mimeType });
          release();
          setState('idle');
          resolve({ blob, url: URL.createObjectURL(blob), duration, levels: [...s.recorded] });
        };
        s.recorder.stop();
      }),
    [],
  );

  const discard = useCallback(() => {
    const s = session.current;
    if (s) {
      s.recorder.onstop = null;
      if (s.recorder.state !== 'inactive') s.recorder.stop();
      release();
    }
    setState('idle');
    setLevels([]);
    setElapsed(0);
  }, []);

  // Leaving mid-recording lets the microphone go.
  useEffect(() => () => release(), []);

  return { state, levels, elapsed, error, start, stop, discard };
}

// Levels squeezed or stretched to `count` bars, keeping each bar's loudest moment.
function resample(levels, count) {
  if (!levels.length || count <= 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const from = Math.floor((i * levels.length) / count);
    const to = Math.max(from + 1, Math.floor(((i + 1) * levels.length) / count));
    return Math.max(...levels.slice(from, to));
  });
}

/**
 * The bars. Live, it shows the latest levels, growing from the left and scrolling once full. Fitted,
 * it spreads the whole recording across its width, darker up to `progress` (0–1).
 * @param {object} props
 * @param {number[]} props.levels
 * @param {boolean} [props.live]
 * @param {number} [props.progress]
 */
export function Waveform({ levels, live, progress = 0 }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fits = Math.floor((width + 2) / BAR_PITCH);
  const bars = live ? levels.slice(-fits) : resample(levels, fits);
  const played = Math.round(progress * bars.length);
  return (
    <span ref={ref} className="playlist-waveform" aria-hidden>
      {bars.map((level, i) => (
        // 2px at silence, up to Figma's 18px.
        <span key={i} data-played={live || i < played || undefined} style={{ height: 2 + Math.round(level * 16) }} />
      ))}
    </span>
  );
}

/**
 * Play, the waveform, and the length (or how far it's played).
 * @param {object} props
 * @param {VoiceClip} props.voice
 * @param {'small' | 'middle'} [props.size] Its Play button: small (24px) in a comment or the composer, middle (32px) beside
 *   other 32px buttons, as in the player's annotation card.
 */
export function VoicePlayer({ voice, size = 'small' }) {
  const { token } = antdTheme.useToken();
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);

  // While it plays, the played part follows the sound frame by frame.
  useEffect(() => {
    if (!playing) return undefined;
    let frame;
    const tick = () => {
      setPosition(audioRef.current?.currentTime ?? 0);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const toggle = () => {
    const audio = audioRef.current;
    if (playing) audio.pause();
    else audio.play();
  };

  const progress = voice.duration ? Math.min(1, position / voice.duration) : 0;
  return (
    <span className="playlist-voice" style={{ gap: token.marginXS }}>
      <audio
        ref={audioRef}
        src={voice.url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setPosition(0);
        }}
      />
      <Tooltip title={playing ? 'Pause' : 'Play'}>
        <Button
          type="text"
          size={size}
          icon={playing ? <PauseIcon /> : <CaretRightFilled />}
          aria-label={playing ? 'Pause voice note' : `Play voice note, ${formatTime(voice.duration)}`}
          onClick={toggle}
        />
      </Tooltip>
      <Waveform levels={voice.levels} progress={progress} />
      <span className="playlist-voice-time" style={{ fontSize: token.fontSizeSM, lineHeight: token.lineHeightSM, fontWeight: token.fontWeightNormal }}>
        {formatTime(playing || position ? position : voice.duration)}
      </span>
    </span>
  );
}
