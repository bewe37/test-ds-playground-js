"use client";

import { Button, Popconfirm } from "antd";

// Press Delete: the question opens above it, its arrow outlined with the body. With no okText the
// button says Confirm, from Prism's locale.
export default function Default() {
  return (
    <Popconfirm title="Delete this file?">
      <Button>Delete</Button>
    </Popconfirm>
  );
}
