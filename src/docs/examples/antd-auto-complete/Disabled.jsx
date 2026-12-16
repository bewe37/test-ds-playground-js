"use client";

import { AutoComplete, Flex } from "antd";

// Can't be typed in or focused; the value stays readable.
export default function Disabled() {
  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 320 }}>
      <label htmlFor="autocomplete-disabled">Email</label>
      <AutoComplete
        id="autocomplete-disabled"
        placeholder="name@example.com"
        value="john@example.com"
        disabled
      />
    </Flex>
  );
}
