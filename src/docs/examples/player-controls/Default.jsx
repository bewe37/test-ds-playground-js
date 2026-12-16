"use client";

import { useCallback, useEffect, useState } from "react";
import { PlayerControls } from "@/components/Player";

export const clips = [
  { id: "c1", start: 8, end: 19, title: "Lineout steal" },
  { id: "c2", start: 24, end: 36, title: "Maul drive" },
  { id: "c3", start: 46, end: 58, title: "Kolisi carry" },
];

// The full match: the time, the transport, mute and speed, and the timeline with its clips. The bar
// paints the player's background (barBg) itself. Shortcuts are off: see Shortcuts.
export default function Default() {
  const player = useFakePlayer();
  return <PlayerControls {...player} clips={clips} shortcuts={false} />;
}

// In an app, `usePlayer(videoRef)` gives the bar its state, from a <video>. The docs have no footage,
// so this stands in for it: the same shape (but the video and full screen), the time running on a
// timer while playing. The other examples import it, and `clips`, from here.
export function useFakePlayer({ duration = 120, time = 12 } = {}) {
  const [currentTime, setCurrentTime] = useState(time);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  if (playing && currentTime >= duration) setPlaying(false);
  useEffect(() => {
    if (!playing) return undefined;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const by = ((now - last) / 1000) * rate;
      last = now;
      setCurrentTime((t) => Math.min(duration, t + by));
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, rate, duration]);
  const onSeek = useCallback(
    (to) => setCurrentTime(Math.max(0, Math.min(duration, to))),
    [duration],
  );
  return {
    currentTime,
    duration,
    playing,
    muted,
    rate,
    onSeek,
    onPlayPause: useCallback(() => setPlaying((p) => !p), []),
    onPause: useCallback(() => setPlaying(false), []),
    // A frame (at 25 a second) back or on, pausing first, as usePlayer's does.
    onStep: useCallback(
      (frames) => {
        setPlaying(false);
        setCurrentTime((t) => Math.max(0, Math.min(duration, t + frames / 25)));
      },
      [duration],
    ),
    onMutedChange: setMuted,
    onRateChange: setRate,
  };
}
