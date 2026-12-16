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

// `selectedClipId`: the picked clip is outlined, with its trim handles. Press a clip to pick it (and go
// to its start), press it again or the empty track (`onTrackPress`) to let it go.
export default function SelectedClip() {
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
  const [picked, setPicked] = useState("c2");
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
      selectedClipId={picked}
      onClipSelect={(clip) => {
        setPicked((id) => (id === clip.id ? null : clip.id));
        seek(clip.start);
      }}
      onTrackPress={() => setPicked(null)}
    />
  );
}
