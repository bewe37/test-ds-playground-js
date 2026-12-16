"use client";

import { PlayerControls } from "@/components/Player";
import { clips, useFakePlayer } from "./Default";

const settingsMenu = {
  items: [
    {
      key: "quality",
      label: "Quality",
      children: ["Auto", "1080p", "720p"].map((q) => ({ key: q, label: q })),
    },
    { key: "shortcuts", label: "Keyboard shortcuts" },
  ],
};

// `settingsMenu` shows Settings, which opens it: the app's own items (antd menu items).
export default function Settings() {
  const player = useFakePlayer();
  return (
    <PlayerControls
      {...player}
      clips={clips}
      settingsMenu={settingsMenu}
      shortcuts={false}
    />
  );
}
