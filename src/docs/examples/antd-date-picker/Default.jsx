"use client";

import { DatePicker, Flex } from "antd";

// A day, picked from the calendar or typed. The calendar floats on the outlined surface.
export default function Default() {
  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 280 }}>
      <label htmlFor="date-default">Date</label>
      <DatePicker id="date-default" />
    </Flex>
  );
}
