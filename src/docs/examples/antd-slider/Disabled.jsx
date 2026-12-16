"use client";

import { Slider } from "antd";

export default function Disabled() {
  return (
    <Slider
      disabled
      defaultValue={30}
      ariaLabelForHandle="Volume"
      style={{ width: "100%", maxWidth: 320 }}
    />
  );
}
