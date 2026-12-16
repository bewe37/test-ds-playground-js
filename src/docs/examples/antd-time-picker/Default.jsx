"use client";

import { TimePicker } from "antd";
import dayjs from "dayjs";

export default function Default() {
  return (
    <TimePicker aria-label="Time" defaultValue={dayjs("2026-01-01T09:30:00")} />
  );
}
