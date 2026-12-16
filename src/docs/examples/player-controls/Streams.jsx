"use client";

import { useState } from "react";
import { PlayerControls } from "@/components/Player";
import { clips, useFakePlayer } from "./Default";

const streams = [
  { key: "s1", label: "Stream 1" },
  { key: "s2", label: "Stream 2" },
  { key: "s3", label: "Tactical" },
];

// More than one of `streams` shows the picker: the camera angle in view, and the others in its menu.
export default function Streams() {
  const player = useFakePlayer();
  const [stream, setStream] = useState("s1");
  return (
    <PlayerControls
      {...player}
      clips={clips}
      streams={streams}
      stream={stream}
      onStreamChange={setStream}
      shortcuts={false}
    />
  );
}
