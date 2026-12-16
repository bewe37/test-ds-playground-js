"use client";

import { Button } from "antd";
import { Tooltip } from "@/components/Tooltip";

// placement="left": it shows to the left of the button. With no room there, it flips to the other side.
export default function Left() {
  return (
    <Tooltip title="Add to library" placement="left">
      <Button>Left</Button>
    </Tooltip>
  );
}
