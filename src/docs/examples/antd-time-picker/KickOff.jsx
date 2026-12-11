"use client";

import { useState } from "react";
import { Flex, TimePicker } from "antd";
import dayjs from "dayjs";

// A kick-off time in 5-minute steps, as the match forms' time columns run. The picked hour and
// minute are filled; the panel floats on the outlined surface every popup uses.
export default function KickOff() {
  const [time, setTime] = useState(dayjs("2025-03-15T19:45"));
  const [open, setOpen] = useState(true);
  return (
    <Flex
      vertical
      gap={8}
      style={{ position: "relative", width: 280, minHeight: 360 }}
    >
      <label htmlFor="kick-off">Kick-off</label>
      <TimePicker
        id="kick-off"
        format="HH:mm"
        minuteStep={5}
        style={{ width: 160 }}
        value={time}
        onChange={setTime}
        open={open}
        onOpenChange={setOpen}
        getPopupContainer={(field) => field.parentElement}
      />
    </Flex>
  );
}
