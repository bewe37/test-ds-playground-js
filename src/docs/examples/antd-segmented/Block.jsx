"use client";

import { useId } from "react";
import { Flex, Segmented } from "antd";

// `block`: the options share the full width of the field, named by the label above it.
export default function Block() {
  const id = useId();

  return (
    <Flex vertical gap={4} style={{ width: "100%", maxWidth: 320 }}>
      <span id={id}>Size</span>
      <Segmented
        block
        aria-labelledby={id}
        options={["Small", "Medium", "Large"]}
      />
    </Flex>
  );
}
