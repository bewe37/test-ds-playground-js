"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";

// Four clips over one stretch of the match, and one after: three lanes, and the overlap past them
// gathered into a stack on the last lane.
const clips = [
  { id: "c1", start: 6, end: 18, title: "Lineout steal" },
  { id: "c2", start: 10, end: 24, title: "Maul drive" },
  { id: "c3", start: 14, end: 22, title: "Turnover at the ruck" },
  { id: "c4", start: 16, end: 28, title: "Kolisi carry" },
  { id: "c5", start: 32, end: 44, title: "Box kick chase" },
];
const duration = 120;
const span = 40;
const last = duration - span;

// Overlapping clips take lanes. Press the stack for a list of its clips, and pick one to go to it.
export default function OverlappingClips() {
  const [currentTime, setCurrentTime] = useState(20);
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
      onClipSelect={(clip) => seek(clip.start)}
    />
  );
}
