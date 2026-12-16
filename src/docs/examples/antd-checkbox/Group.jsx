"use client";

import { Checkbox, Flex } from "antd";

// Any number of a set, drawn from options.
export default function Group() {
  return (
    <Flex vertical gap={8}>
      <span id="checkbox-group">Notify me by</span>
      <Checkbox.Group
        aria-labelledby="checkbox-group"
        options={["Email", "SMS", "Push"]}
        defaultValue={["Email"]}
      />
    </Flex>
  );
}
