"use client";

import { TimePicker } from "antd";
import dayjs from "dayjs";

// `format="HH:mm"`: no seconds column, and none in the field.
export default function HoursAndMinutes() {
  return (
    <TimePicker
      aria-label="Time"
      defaultValue={dayjs("2026-01-01T09:30:00")}
      format="HH:mm"
    />
  );
}
