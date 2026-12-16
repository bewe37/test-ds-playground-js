"use client";

import { Checkbox } from "antd";

// A box with no words, as on a selectable row or card: aria-label names it.
export default function WithoutLabel() {
  return <Checkbox aria-label="Select John McGinn" />;
}
