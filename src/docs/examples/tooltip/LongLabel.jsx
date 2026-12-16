"use client";

import { Button } from "antd";
import { Tooltip } from "@/components/Tooltip";

// Past 280px a label wraps onto more lines rather than running across the page.
export default function LongLabel() {
  return (
    <Tooltip title="Adds this to your library, where everyone in your workspace can find it, open it and make a copy of their own.">
      <Button>Hover me</Button>
    </Tooltip>
  );
}
