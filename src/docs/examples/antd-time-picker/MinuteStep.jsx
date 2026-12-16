"use client";

import { TimePicker } from "antd";
import dayjs from "dayjs";

// `minuteStep={5}`: the minutes column offers every fifth minute only.
export default function MinuteStep() {
  return (
    <TimePicker
      aria-label="Time"
      defaultValue={dayjs("2026-01-01T09:30:00")}
      format="HH:mm"
      minuteStep={5}
    />
  );
}
