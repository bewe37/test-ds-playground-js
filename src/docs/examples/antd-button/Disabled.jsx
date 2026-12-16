"use client";

import { Button } from "antd";

// Can't be pressed or focused until what it needs is there.
export default function Disabled() {
  return <Button disabled>Save</Button>;
}
