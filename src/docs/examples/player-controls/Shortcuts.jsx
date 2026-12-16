"use client";

import { useState } from "react";
import { PlayerControls } from "@/components/Player";
import { clips, useFakePlayer } from "./Default";

// `shortcuts` listens on the whole page (Space, the arrows, I, Q, M…). With more than one bar on a
// page, turn them on only for the one in use: here, while focus is in it. Click anywhere on it (the
// wrapper takes focus, `tabIndex={-1}`) or Tab into it, then press Space, ← or →.
export default function Shortcuts() {
  const player = useFakePlayer();
  const [inUse, setInUse] = useState(false);
  return (
    <div
      tabIndex={-1}
      style={{ width: "100%", outline: "none" }}
      onFocus={() => setInUse(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setInUse(false);
      }}
    >
      <PlayerControls {...player} clips={clips} shortcuts={inUse} />
    </div>
  );
}
