"use client";

import { useState } from "react";
import { Timeline } from "@/components/Timeline";

// Clip mode: the timeline is one clip with a little of the match either side. Times count from the
// clip's start (`origin`), the playhead keeps inside it, and its ends drag (or arrow a frame at a time)
// to change its length (`onClipEdge`), shown over the end as it moves (`editLength`). No `onPan`: the
// view holds still.
export default function ClipMode() {
  const [clip, setClip] = useState({
    id: "c3",
    start: 46,
    end: 58,
    title: "Kolisi carry",
  });
  const [currentTime, setCurrentTime] = useState(50);
  const moveEdge = (id, edge, time) =>
    setClip((c) =>
      edge === "start"
        ? { ...c, start: Math.max(42, Math.min(time, c.end - 1)) }
        : { ...c, end: Math.min(62, Math.max(time, c.start + 1)) },
    );
  return (
    <Timeline
      currentTime={currentTime}
      duration={120}
      start={42}
      span={20}
      origin={clip.start}
      clips={[clip]}
      annotations={[]}
      selectedClipId={clip.id}
      onClipEdge={moveEdge}
      editLength
      onSeek={(t) =>
        setCurrentTime(Math.max(clip.start, Math.min(clip.end, t)))
      }
    />
  );
}
