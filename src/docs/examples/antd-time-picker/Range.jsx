"use client";

import { TimePicker } from "antd";

// `TimePicker.RangePicker`: a start and an end time in one field.
export default function Range() {
  return (
    <TimePicker.RangePicker
      aria-label="Time range"
      placeholder={["Start", "End"]}
    />
  );
}
