"use client";

import { Button, Popconfirm } from "antd";

// okText names the action, so the button says what it does.
export default function NamedButton() {
  return (
    <Popconfirm title="Delete this file?" okText="Delete">
      <Button>Delete</Button>
    </Popconfirm>
  );
}
