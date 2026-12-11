"use client";

import { Flex, Input } from "antd";

// Small, middle (the default) and large. Middle and large lose the 1px border from their 12px side
// padding (11 inside it); small keeps antd's 7, already measured inside the border.
export default function Sizes() {
  return (
    <Flex vertical gap={12} style={{ width: 320 }}>
      <Input
        size="small"
        aria-label="Page name, small"
        defaultValue="First half"
      />
      <Input aria-label="Page name, middle" defaultValue="First half" />
      <Input
        size="large"
        aria-label="Page name, large"
        defaultValue="First half"
      />
    </Flex>
  );
}
