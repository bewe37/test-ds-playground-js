"use client";

import { Checkbox } from "antd";

// indeterminate: some of a set are ticked. Pressing it ticks them all.
export default function PartTicked() {
  return <Checkbox indeterminate>Select all</Checkbox>;
}
