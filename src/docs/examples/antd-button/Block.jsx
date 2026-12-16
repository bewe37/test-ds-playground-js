"use client";

import { Button } from "antd";

// The width of what it sits in: the one action at the end of a list.
export default function Block() {
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <Button block>Add</Button>
    </div>
  );
}
