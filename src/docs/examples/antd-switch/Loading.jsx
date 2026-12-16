"use client";

import { useId } from "react";
import { Flex, Switch } from "antd";

// `loading`: a spinner in the handle while the change is saved; it can’t be flipped until then.
export default function Loading() {
  const id = useId();

  return (
    <Flex gap={8} align="center">
      <Switch id={id} loading defaultChecked />
      <label htmlFor={id}>Notifications</label>
    </Flex>
  );
}
