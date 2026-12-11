"use client";

import { useState } from "react";
import { Flex, TimePicker } from "antd";
import dayjs from "dayjs";

// A start and an end time: when a match's stream runs. Closed, it's a field like the others.
export default function BroadcastWindow() {
  const [range, setRange] = useState([
    dayjs("2025-03-15T19:30"),
    dayjs("2025-03-15T21:45"),
  ]);
  return (
    <Flex vertical gap={8} align="start">
      <span id="stream-window">Stream runs</span>
      <TimePicker.RangePicker
        aria-labelledby="stream-window"
        format="HH:mm"
        minuteStep={15}
        placeholder={["Starts", "Ends"]}
        value={range}
        onChange={setRange}
      />
    </Flex>
  );
}
