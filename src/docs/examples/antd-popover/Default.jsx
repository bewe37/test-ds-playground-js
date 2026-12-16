"use client";

import { Button, Popover } from "antd";

// Rest the pointer on Open (antd's default trigger, hover). Prism pads the body 12px by 16px, as
// Figma does, outlines it and draws no arrow.
export default function Default() {
  return (
    <Popover content="Shared with John McGinn">
      <Button>Open</Button>
    </Popover>
  );
}
