"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";
import { formatTime } from "@/components/time";

const clips = [
  { id: "c1", start: 8, end: 19, title: "Lineout steal" },
  { id: "c2", start: 24, end: 36, title: "Maul drive" },
  { id: "c3", start: 46, end: 58, title: "Kolisi carry" },
];
const duration = 120;
const span = 40;
const last = duration - span;

// `draft`: a new clip, in green, the others stepping back. Drag an end's handle (`onDraftEdge`) or the
// clip itself (`onDraftMove`), or focus either and use the arrows, a frame at a time. The window starts
// at 0:21, so the new clip is in view.
export default function MakingAClip() {
  const [currentTime, setCurrentTime] = useState(41);
  const [start, setStart] = useState(21);
  const pan = (by) => setStart((s) => Math.max(0, Math.min(last, s + by)));
  const seek = (time) => {
    const t = Math.max(0, Math.min(duration, time));
    setCurrentTime(t);
    setStart((s) =>
      t < s || t > s + span ? Math.max(0, Math.min(last, t - span / 2)) : s,
    );
  };
  const [draft, setDraft] = useState({ start: 37, end: 45, edge: null });
  const length = draft.end - draft.start;
  const moveEdge = (edge, t) =>
    setDraft((d) =>
      edge === "start"
        ? { ...d, start: Math.max(0, Math.min(t, d.end - 1)), edge }
        : { ...d, end: Math.min(duration, Math.max(t, d.start + 1)), edge },
    );
  const move = (to) => {
    const from = Math.max(0, Math.min(duration - length, to));
    setDraft({ start: from, end: from + length, edge: "move" });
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
      draft={{ ...draft, label: `New clip · ${formatTime(length)}` }}
      onDraftEdge={moveEdge}
      onDraftMove={move}
      onClipSelect={(clip) => seek(clip.start)}
    />
  );
}
