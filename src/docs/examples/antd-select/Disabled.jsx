"use client";

import { Select } from "antd";

const sizes = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export default function Disabled() {
  return (
    <Select
      disabled
      aria-label="Size"
      defaultValue="medium"
      options={sizes}
      style={{ width: "100%", maxWidth: 240 }}
    />
  );
}
