"use client";

import { DatePicker } from "antd";

// Two days, a start and an end. The days between take the toned-down selected fill.
export default function Range() {
  return (
    <DatePicker.RangePicker
      aria-label="Date range"
      placeholder={["Start date", "End date"]}
      style={{ width: "100%", maxWidth: 320 }}
    />
  );
}
