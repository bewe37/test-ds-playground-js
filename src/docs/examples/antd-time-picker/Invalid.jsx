"use client";

import { TimePicker } from "antd";

// `status="error"`: still usable; the border turns red.
export default function Invalid() {
  return <TimePicker aria-label="Time" status="error" />;
}
