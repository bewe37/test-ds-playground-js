"use client";

import { Segmented } from "antd";

export default function Default() {
  return <Segmented aria-label="Size" options={["Small", "Medium", "Large"]} />;
}
