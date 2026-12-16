"use client";

import { Flex, Radio } from "antd";

// The options as a row of joined buttons; the picked one is outlined.
export default function Buttons() {
  return (
    <Flex vertical gap={8}>
      <span id="radio-buttons">Size</span>
      <Radio.Group
        aria-labelledby="radio-buttons"
        options={["Small", "Medium", "Large"]}
        defaultValue="Medium"
        optionType="button"
      />
    </Flex>
  );
}
