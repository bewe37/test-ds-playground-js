"use client";

import { Button } from "antd";
import { Tooltip } from "@/components/Tooltip";

// A disabled button takes no pointer events, so Tooltip wraps it in a span that does: its tooltip says
// why it's off and what to do about it.
export default function DisabledReason() {
  return (
    <Tooltip title="Add a title to publish">
      <Button type="primary" disabled>
        Publish
      </Button>
    </Tooltip>
  );
}
