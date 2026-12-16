"use client";

import { Button, Popconfirm } from "antd";

// A line under the question, for what happens next.
export default function WithDescription() {
  return (
    <Popconfirm title="Delete this file?" description="This can’t be undone.">
      <Button>Delete</Button>
    </Popconfirm>
  );
}
