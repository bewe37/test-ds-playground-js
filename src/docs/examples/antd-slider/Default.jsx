"use client";

import { Slider } from "antd";

export default function Default() {
  return (
    <Slider
      defaultValue={30}
      ariaLabelForHandle="Volume"
      style={{ width: "100%", maxWidth: 320 }}
    />
  );
}
