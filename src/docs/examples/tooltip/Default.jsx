"use client";

import { Button } from "antd";
import { Tooltip } from "@/components/Tooltip";

// Rest the pointer on the button: the label shows after half a second, above it. Tab onto it and it
// shows at once.
export default function Default() {
  return (
    <Tooltip title="Add to library">
      <Button>Hover me</Button>
    </Tooltip>
  );
}
