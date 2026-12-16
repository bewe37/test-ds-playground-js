"use client";

import { Select } from "antd";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export default function Default() {
  return (
    <Select
      aria-label="Size"
      placeholder="Select a size"
      options={sizes}
      style={{ width: "100%", maxWidth: 240 }}
    />
  );
}
