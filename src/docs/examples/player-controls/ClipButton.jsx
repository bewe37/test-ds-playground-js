"use client";

import { useState } from "react";
import { PlayerControls } from "@/components/Player";
import { clips as saved, useFakePlayer } from "./Default";

// `onClipCreate` shows Clip. Press it: a 2-second clip from the playhead, its ends to drag, and the
// Save clip card, which floats 16px above the bar (over the video, in an app): hence the room above.
export default function ClipButton() {
  const player = useFakePlayer();
  const [clips, setClips] = useState(saved);
  return (
    <div style={{ width: "100%", paddingTop: 64 }}>
      <PlayerControls
        {...player}
        clips={clips}
        onClipCreate={(clip) =>
          setClips((list) => [...list, { id: `c${list.length + 1}`, ...clip }])
        }
        shortcuts={false}
      />
    </div>
  );
}
