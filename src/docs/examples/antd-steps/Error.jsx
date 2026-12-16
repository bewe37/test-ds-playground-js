"use client";

import { Steps } from "antd";

const items = [
  { title: "Profile" },
  { title: "Billing" },
  { title: "Confirm" },
];

// `status="error"` marks the current step as failed: its icon and title turn red.
export default function ErrorStatus() {
  return (
    <Steps
      status="error"
      current={1}
      items={items}
      style={{ width: "100%", maxWidth: 560 }}
    />
  );
}
