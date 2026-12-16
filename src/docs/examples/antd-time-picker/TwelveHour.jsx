"use client";

import { TimePicker } from "antd";
import dayjs from "dayjs";

// `use12Hours`: hours 1 to 12 and an AM/PM column.
export default function TwelveHour() {
  return (
    <TimePicker
      aria-label="Time"
      defaultValue={dayjs("2026-01-01T09:30:00")}
      use12Hours
      format="h:mm a"
    />
  );
}
