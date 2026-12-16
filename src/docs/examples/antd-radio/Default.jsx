"use client";

import { Flex, Radio } from "antd";

// Exactly one of a few, all in view. In dark mode the dot is dark on the light circle.
export default function Default() {
  return (
    <Flex vertical gap={8}>
      <span id="radio-default">Size</span>
      <Radio.Group
        aria-labelledby="radio-default"
        options={["Small", "Medium", "Large"]}
        defaultValue="Medium"
      />
    </Flex>
  );
}
