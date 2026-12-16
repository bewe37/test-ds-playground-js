"use client";

import { Flex, Radio } from "antd";

// The options in a column, for longer words.
export default function Vertical() {
  return (
    <Flex vertical gap={8}>
      <span id="radio-vertical">Size</span>
      <Radio.Group
        aria-labelledby="radio-vertical"
        options={["Small", "Medium", "Large"]}
        defaultValue="Medium"
        vertical
      />
    </Flex>
  );
}
