"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";

const clips = [
  { id: "c1", start: 8, end: 19, title: "Lineout steal" },
  { id: "c2", start: 24, end: 36, title: "Maul drive" },
  { id: "c3", start: 46, end: 58, title: "Kolisi carry" },
];
const duration = 120;
const span = 40;
const last = duration - span;

// `overview`: the whole match in a strip under the track, with its clips, the playhead and the part in
// view. Drag that part, or press elsewhere on the strip, to look there: it moves the view (`onPan`),
// not the playhead.
export default function WithOverview() {
  const [currentTime, setCurrentTime] = useState(12);
  const [start, setStart] = useState(0);
  const pan = (by) => setStart((s) => Math.max(0, Math.min(last, s + by)));
  const seek = (time) => {
    const t = Math.max(0, Math.min(duration, time));
    setCurrentTime(t);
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
      onSeek={seek}
      onPan={pan}
      clips={clips}
      annotations={[]}
      overview
      onClipSelect={(clip) => seek(clip.start)}
    />
  );
}
