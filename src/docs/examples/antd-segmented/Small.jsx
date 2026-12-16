"use client";

import { Segmented } from "antd";

export default function Small() {
  return (
    <Segmented
      size="small"
      aria-label="Size"
      options={["Small", "Medium", "Large"]}
    />
  );
}
