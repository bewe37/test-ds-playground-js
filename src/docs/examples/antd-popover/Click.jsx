"use client";

import { Button, Popover } from "antd";

// Opens on a click and stays until a click outside, as every popover in the app does.
export default function Click() {
  return (
    <Popover trigger="click" content="Shared with John McGinn">
      <Button>Open</Button>
    </Popover>
  );
}
