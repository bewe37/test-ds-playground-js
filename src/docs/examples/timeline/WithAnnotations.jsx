"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";

const clips = [
  { id: "c1", start: 8, end: 19, title: "Lineout steal" },
  { id: "c2", start: 24, end: 36, title: "Maul drive" },
  { id: "c3", start: 46, end: 58, title: "Kolisi carry" },
];
const annotations = [
  {
    id: "a1",
    time: 16,
    initials: "JM",
    drawing: true,
    text: "Second defender commits too early.",
  },
  { id: "a2", time: 30, initials: "AK", text: "Good line speed here." },
];
const duration = 120;
const span = 40;
const last = duration - span;

// `annotations`: each author's initials on a marker over the ruler, the comment on hover or focus, and
// a pencil when there's a drawing. Press one: the playhead goes to it, and while it's there
// (`selectedAnnotationId`) the initials join the playhead's time.
export default function WithAnnotations() {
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
  const on = annotations.find((a) => Math.abs(a.time - currentTime) < 0.02);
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
      annotations={annotations}
      selectedAnnotationId={on?.id}
      onClipSelect={(clip) => seek(clip.start)}
    />
  );
}
