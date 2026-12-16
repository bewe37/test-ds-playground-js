"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";

const clips = [
  { id: "c1", start: 8, end: 19, title: "Lineout steal" },
  { id: "c2", start: 24, end: 36, title: "Maul drive" },
  { id: "c3", start: 46, end: 58, title: "Kolisi carry" },
];
const duration = 120;
const span = 40; // seconds across the timeline
const last = duration - span; // where the window can start, at most

// It's controlled: the owner keeps the playhead's time and the window in view, and moves them when
// the timeline asks. Press or drag the ruler to scrub; drag past an end to pan; arrows step a second.
export default function Default() {
  const [currentTime, setCurrentTime] = useState(12);
  const [start, setStart] = useState(0);
  const pan = (by) => setStart((s) => Math.max(0, Math.min(last, s + by)));
  const seek = (time) => {
    const t = Math.max(0, Math.min(duration, time));
    setCurrentTime(t);
    // A seek out of view (the arrow keys) brings the window to it.
    setStart((s) =>
      t < s || t > s + span ? Math.max(0, Math.min(last, t - span / 2)) : s,
    );
  };
  return (
    <Timeline
      currentTime={currentTime}
      duration={duration}
      start={start}
      span={span}
      startRange={[0, last]}
      clips={clips}
      annotations={[]}
      onSeek={seek}
      onPan={pan}
      onClipSelect={(clip) => seek(clip.start)}
    />
  );
}
