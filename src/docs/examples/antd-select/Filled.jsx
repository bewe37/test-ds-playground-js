"use client";

import { Select } from "antd";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

// `variant="filled"`: a tinted ground and no border.
export default function Filled() {
  return (
    <Select
      variant="filled"
      aria-label="Size"
      defaultValue="medium"
      options={sizes}
      style={{ width: "100%", maxWidth: 240 }}
    />
  );
}
