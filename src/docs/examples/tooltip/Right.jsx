"use client";

import { Button } from "antd";
import { Tooltip } from "@/components/Tooltip";

// placement="right": it shows to the right of the button. With no room there, it flips to the other side.
export default function Right() {
  return (
    <Tooltip title="Add to library" placement="right">
      <Button>Right</Button>
    </Tooltip>
  );
}
