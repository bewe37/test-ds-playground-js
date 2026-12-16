"use client";

import { Slider } from "antd";

// `dots` with a `step`: a dot on the track at every value it can stop on. The end dots centre on
// the track's ends; in a box of its own the slider keeps antd's margin, which holds them.
export default function Dots() {
  return (
    <div style={{ width: "100%", maxWidth: 330 }}>
      <Slider dots step={10} defaultValue={40} ariaLabelForHandle="Volume" />
    </div>
  );
}
