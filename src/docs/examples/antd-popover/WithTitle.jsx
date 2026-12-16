"use client";

import { Button, Popover } from "antd";

// A title over the content, in the body's padding.
export default function WithTitle() {
  return (
    <Popover title="John McGinn" content="john@example.com">
      <Button>Open</Button>
    </Popover>
  );
}
