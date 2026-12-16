"use client";

import { Segmented } from "antd";

// An option with `disabled` shows but can't be picked.
export default function DisabledOption() {
  return (
    <Segmented
      aria-label="Size"
      options={[
        { value: "small", label: "Small" },
        { value: "medium", label: "Medium" },
        { value: "large", label: "Large", disabled: true },
      ]}
    />
  );
}
