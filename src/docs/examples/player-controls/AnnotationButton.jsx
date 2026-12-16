"use client";

import { useRef, useState } from "react";
import { PlayerControls } from "@/components/Player";
import { clips, useFakePlayer } from "./Default";

// `onAnnotationCreate` shows Annotation, in clip mode. Press it: the video pauses, you draw on it
// (`videoRef`: here an empty video, as the docs have no footage) and the card floats above the bar.
// Post adds a marker to the timeline.
export default function AnnotationButton() {
  const videoRef = useRef(null);
  const player = useFakePlayer({ time: 48 });
  const [annotations, setAnnotations] = useState([]);
  const post = ({ time, text, voice, shapes, hold }) =>
    setAnnotations((list) => [
      ...list,
      {
        id: `a${list.length + 1}`,
        time,
        initials: "JM",
        hold,
        shapes,
        text: text || (voice ? "Voice note" : "Drawing"),
        drawing: shapes.length > 0,
      },
    ]);
  return (
    <div style={{ width: "100%" }}>
      {/* The element the video fills is the drawing's: positioned. */}
      <div style={{ position: "relative", aspectRatio: "16 / 9" }}>
        <video
          ref={videoRef}
          aria-hidden
          style={{ width: "100%", height: "100%", background: "#000" }}
        />
      </div>
      <PlayerControls
        {...player}
        clips={clips}
        mode="clip"
        clip={clips[2]}
        videoRef={videoRef}
        user={{ name: "John McGinn" }}
        annotations={annotations}
        onAnnotationCreate={post}
        shortcuts={false}
      />
    </div>
  );
}
