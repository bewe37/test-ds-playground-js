"use client";

import { Select } from "antd";

const colours = ["Red", "Green", "Blue", "Yellow"].map((c) => ({
  value: c,
  label: c,
}));

// `mode="multiple"`: several values from the list, kept as chips.
export default function Multiple() {
  return (
    <Select
      mode="multiple"
      aria-label="Colours"
      placeholder="Select colours"
      defaultValue={["Red", "Blue"]}
      options={colours}
      style={{ width: "100%", maxWidth: 320 }}
    />
  );
}
