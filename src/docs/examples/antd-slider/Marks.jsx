"use client";

import { Slider } from "antd";

// `marks`: labels under the track at the values that matter. Each label centres on its value, so
// the end ones hang past the track: the padding keeps "0%" and "100%" inside the box.
export default function Marks() {
  return (
    <div style={{ width: "100%", maxWidth: 360, paddingInline: 15 }}>
      <Slider
        marks={{ 0: "0%", 50: "50%", 100: "100%" }}
        defaultValue={50}
        ariaLabelForHandle="Volume"
        ariaValueTextFormatterForHandle={(v) => `${v}%`}
      />
    </div>
  );
}
