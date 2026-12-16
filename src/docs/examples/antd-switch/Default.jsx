"use client";

import { useId } from "react";
import { Flex, Switch } from "antd";

export default function Default() {
  const id = useId();

  return (
    <Flex gap={8} align="center">
      <Switch id={id} />
      <label htmlFor={id}>Notifications</label>
    </Flex>
  );
}
