"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";

const clips = [
  { id: "c1", start: 8, end: 19, title: "Lineout steal" },
  { id: "c2", start: 24, end: 36, title: "Maul drive" },
  { id: "c3", start: 46, end: 58, title: "Kolisi carry" },
];
const marks = [
  { id: "m1", time: 4, label: "Tackle" },
  { id: "m2", time: 21, label: "Pass" },
  { id: "m3", time: 38, label: "Carry" },
];
const duration = 120;
const span = 40;
const last = duration - span;

// `marks`: moments on the track as thin ticks, where they are mattering more than how long. Hover or
// focus one for what it is and when; press it to go there.
export default function WithMarks() {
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
      marks={marks}
      onClipSelect={(clip) => seek(clip.start)}
    />
  );
}
