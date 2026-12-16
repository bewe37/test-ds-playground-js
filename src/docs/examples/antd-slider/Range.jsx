"use client";

import { Slider } from "antd";

// `range`: two handles pick a span. Each handle has its own name.
export default function Range() {
  return (
    <Slider
      range
      defaultValue={[20, 60]}
      ariaLabelForHandle={["Minimum", "Maximum"]}
      style={{ width: "100%", maxWidth: 320 }}
    />
  );
}
