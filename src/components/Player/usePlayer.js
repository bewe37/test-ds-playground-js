'use client';

import { useCallback, useEffect, useState } from 'react';

// Connects PlayerControls to a <video>: its time, length, playing, sound and speed as state, and
// the actions the controls call. The video stays the source of truth; this only follows its events.

/**
 * @param {import('react').RefObject<HTMLVideoElement>} videoRef
 * @param {object} [options]
 * @param {import('react').RefObject<HTMLElement>} [options.fullscreenRef] What goes fullscreen, e.g. the video and its controls together. The video alone if not given.
 * @param {number} [options.frameRate] For stepping a frame at a time. 25 (broadcast) by default.
 */
export function usePlayer(videoRef, { fullscreenRef, frameRate = 25 } = {}) {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const sync = () => {
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
      setPlaying(!video.paused && !video.ended);
      setMuted(video.muted);
      setRate(video.playbackRate);
      setCurrentTime(video.currentTime);
    };
    // timeupdate fires only about four times a second; while playing, follow the frames instead so
    // the playhead moves smoothly.
    let frame;
    const follow = () => {
      setCurrentTime(video.currentTime);
      frame = requestAnimationFrame(follow);
    };
    const onPlay = () => {
      sync();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };
    const onStop = () => {
      cancelAnimationFrame(frame);
      sync();
    };
    // seeking as well as seeked: a seek from elsewhere (the app, the video's own controls) shows at
    // once, before its frame has loaded.
    const events = { loadedmetadata: sync, durationchange: sync, volumechange: sync, ratechange: sync, seeking: sync, seeked: sync, timeupdate: sync, playing: onPlay, pause: onStop, ended: onStop };
    for (const [name, handler] of Object.entries(events)) video.addEventListener(name, handler);
    sync();
    if (!video.paused) onPlay();
    return () => {
      cancelAnimationFrame(frame);
      for (const [name, handler] of Object.entries(events)) video.removeEventListener(name, handler);
    };
  }, [videoRef]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const seek = useCallback(
    (time) => {
      const video = videoRef.current;
      if (!video) return;
      const end = Number.isFinite(video.duration) ? video.duration : time;
      video.currentTime = Math.min(end, Math.max(0, time));
      // Show it straight away; seeked confirms it once the frame is there.
      setCurrentTime(video.currentTime);
    },
    [videoRef],
  );

  const playPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) video.play().catch(() => {});
    else video.pause();
  }, [videoRef]);

  const pause = useCallback(() => videoRef.current?.pause(), [videoRef]);

  // A frame forward or back, pausing first: stepping only makes sense on a still picture.
  const step = useCallback(
    (frames) => {
      const video = videoRef.current;
      if (!video) return;
      video.pause();
      seek(video.currentTime + frames / frameRate);
    },
    [videoRef, seek, frameRate],
  );

  const setMutedTo = useCallback(
    (next) => {
      if (videoRef.current) videoRef.current.muted = next;
    },
    [videoRef],
  );

  const setRateTo = useCallback(
    (next) => {
      if (videoRef.current) videoRef.current.playbackRate = next;
    },
    [videoRef],
  );

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else (fullscreenRef?.current ?? videoRef.current)?.requestFullscreen?.().catch(() => {});
  }, [videoRef, fullscreenRef]);

  return {
    // The video itself, for the controls to draw annotations over.
    videoRef,
    currentTime,
    duration,
    playing,
    muted,
    rate,
    fullscreen,
    onSeek: seek,
    onPlayPause: playPause,
    onPause: pause,
    onStep: step,
    onMutedChange: setMutedTo,
    onRateChange: setRateTo,
    onFullscreenChange: toggleFullscreen,
  };
}
