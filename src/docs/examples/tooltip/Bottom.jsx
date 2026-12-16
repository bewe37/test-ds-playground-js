"use client";

import { Button } from "antd";
import { Tooltip } from "@/components/Tooltip";

// placement="bottom": it shows below the button. With no room there, it flips to the other side.
export default function Bottom() {
  return (
    <Tooltip title="Add to library" placement="bottom">
      <Button>Bottom</Button>
    </Tooltip>
  );
}
