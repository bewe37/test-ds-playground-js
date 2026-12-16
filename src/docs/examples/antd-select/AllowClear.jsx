"use client";

import { Select } from "antd";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

// `allowClear`: a cross on hover empties the field, back to its placeholder.
export default function AllowClear() {
  return (
    <Select
      allowClear
      aria-label="Size"
      placeholder="None"
      defaultValue="medium"
      options={sizes}
      style={{ width: "100%", maxWidth: 240 }}
    />
  );
}
