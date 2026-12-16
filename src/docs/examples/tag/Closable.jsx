"use client";

import { useState } from "react";
import { Button } from "antd";
import { Tag } from "@/components/Tag";

// antd's closable passes through: an × after the words removes the tag (onClose).
export default function Closable() {
  const [open, setOpen] = useState(true);

  return open ? (
    <Tag variant="outlined" closable onClose={() => setOpen(false)}>
      Video
    </Tag>
  ) : (
    <Button onClick={() => setOpen(true)}>Show tag</Button>
  );
}
