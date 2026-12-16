"use client";

import { PlayerControls } from "@/components/Player";
import { clips, useFakePlayer } from "./Default";

// `mode="clip"`: one clip (`clip`), with a little of the match either side. The time counts from the
// clip's start, out of its length, and playback stops at its end.
export default function ClipMode() {
  const player = useFakePlayer({ time: 48 });
  return (
    <PlayerControls
      {...player}
      clips={clips}
      mode="clip"
      clip={clips[2]}
      shortcuts={false}
    />
  );
}
