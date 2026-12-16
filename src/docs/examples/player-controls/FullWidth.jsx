"use client";

import { PlayerControls } from "@/components/Player";
import { clips, useFakePlayer } from "./Default";

// 1240px wide and over, the bar shows the zoom buttons, and −1s and +1s; Clip and Annotation, when
// shown, carry their names and keys. Narrower, it sheds them (the other examples are under 840px).
export default function FullWidth() {
  const player = useFakePlayer();
  return <PlayerControls {...player} clips={clips} shortcuts={false} />;
}
