"use client";

import { MessageOutlined } from "@ant-design/icons";
import { Button, Tooltip } from "antd";

// A long label wraps at the tooltip's 250px. The tooltip doesn't take the pointer, so it never gets
// between the pointer and what's under it.
export default function LongLabel() {
  return (
    <Tooltip
      placement="bottom"
      title="Their 13 drifts in off the touchline here, so the overlap is on. Hold the outside channel."
    >
      <Button icon={<MessageOutlined />}>Annotation at 12:04</Button>
    </Tooltip>
  );
}
