"use client";

import { Flex, Radio } from "antd";

// Can't be picked or focused; the pick stays readable.
export default function Disabled() {
  return (
    <Flex vertical gap={8}>
      <span id="radio-disabled">Size</span>
      <Radio.Group
        aria-labelledby="radio-disabled"
        options={["Small", "Medium", "Large"]}
        defaultValue="Medium"
        disabled
      />
    </Flex>
  );
}
