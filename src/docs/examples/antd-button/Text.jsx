"use client";

import { Button } from "antd";

// A quiet action beside others: no border or fill until the pointer is on it.
export default function TextButton() {
  return <Button type="text">Cancel</Button>;
}
