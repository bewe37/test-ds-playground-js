"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";
import { formatTime } from "@/components/time";

const clips = [
  { id: "c1", start: 8, end: 19, title: "Lineout steal" },
  { id: "c2", start: 24, end: 36, title: "Maul drive" },
  { id: "c3", start: 46, end: 58, title: "Kolisi carry" },
];
const markedIn = 37; // where marking started
const duration = 120;
const span = 40;
const last = duration - span;

// `marking`: a clip being marked as it plays, dashed, from where it started to the playhead. Press or
// drag the ruler: it follows the playhead. It can't be picked; it's not a clip yet. The window starts
// at 0:23, so the marking is in view.
export default function Marking() {
  const [currentTime, setCurrentTime] = useState(43);
  const [start, setStart] = useState(23);
  const pan = (by) => setStart((s) => Math.max(0, Math.min(last, s + by)));
  const seek = (time) => {
    const t = Math.max(0, Math.min(duration, time));
    setCurrentTime(t);
    setStart((s) =>
      t < s || t > s + span ? Math.max(0, Math.min(last, t - span / 2)) : s,
    );
  };
  const from = Math.min(markedIn, currentTime);
  const to = Math.max(markedIn, currentTime);
  return (
    <Timeline
      currentTime={currentTime}
      duration={duration}
      start={start}
      span={span}
      startRange={[0, last]}
      onSeek={seek}
      onPan={pan}
      clips={clips}
      annotations={[]}
      marking={{
        start: from,
        end: to,
        label: `Marking · ${formatTime(to - from)}`,
      }}
      onClipSelect={(clip) => seek(clip.start)}
    />
  );
}
