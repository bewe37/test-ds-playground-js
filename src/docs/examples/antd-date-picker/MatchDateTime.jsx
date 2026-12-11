"use client";

import { useState } from "react";
import { DatePicker, Flex } from "antd";
import dayjs from "dayjs";

// A match's date and time, as on New match and a match's Settings: the day, then the time in 5-minute
// steps. The calendar opens with the example; it floats on the outlined surface every popup uses.
export default function MatchDateTime() {
  const [date, setDate] = useState(dayjs("2025-03-15T19:45"));
  const [open, setOpen] = useState(true);
  return (
    <Flex
      vertical
      gap={8}
      style={{ position: "relative", width: 560, minHeight: 440 }}
    >
      <label htmlFor="match-date">Date and time</label>
      <DatePicker
        id="match-date"
        showTime={{ format: "HH:mm", minuteStep: 5 }}
        format="MMM D, YYYY HH:mm"
        style={{ width: 280 }}
        value={date}
        onChange={setDate}
        open={open}
        onOpenChange={setOpen}
        getPopupContainer={(field) => field.parentElement}
      />
    </Flex>
  );
}
