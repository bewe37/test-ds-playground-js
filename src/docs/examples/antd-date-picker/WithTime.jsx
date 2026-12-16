"use client";

import { DatePicker, Flex } from "antd";

// The day, then the time in 5-minute steps. The picked hour and minute take the selected fill.
export default function WithTime() {
  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 280 }}>
      <label htmlFor="date-time">Date and time</label>
      <DatePicker
        id="date-time"
        showTime={{ format: "HH:mm", minuteStep: 5 }}
        format="MMM D, YYYY HH:mm"
      />
    </Flex>
  );
}
