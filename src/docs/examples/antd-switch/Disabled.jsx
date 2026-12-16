"use client";

import { useId } from "react";
import { Flex, Switch } from "antd";

// `disabled`: shows its setting, greyed, but can’t be flipped.
export default function Disabled() {
  const id = useId();

  return (
    <Flex gap={8} align="center">
      <Switch id={id} disabled />
      <label htmlFor={id}>Notifications</label>
    </Flex>
  );
}
