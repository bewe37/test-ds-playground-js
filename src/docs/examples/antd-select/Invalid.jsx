"use client";

import { Select } from "antd";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

// `status="error"`: still usable; the border turns red.
export default function Invalid() {
  return (
    <Select
      status="error"
      aria-label="Size"
      placeholder="Select a size"
      options={sizes}
      style={{ width: "100%", maxWidth: 240 }}
    />
  );
}
