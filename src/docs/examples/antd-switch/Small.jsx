"use client";

import { useId } from "react";
import { Flex, Switch } from "antd";

// `size="small"`: for a dense row.
export default function Small() {
  const id = useId();

  return (
    <Flex gap={8} align="center">
      <Switch id={id} size="small" defaultChecked />
      <label htmlFor={id}>Notifications</label>
    </Flex>
  );
}
