"use client";

import { Steps } from "antd";

const items = [
  { title: "Profile" },
  { title: "Billing" },
  { title: "Confirm" },
];

export default function Small() {
  return (
    <Steps
      size="small"
      current={1}
      items={items}
      style={{ width: "100%", maxWidth: 560 }}
    />
  );
}
