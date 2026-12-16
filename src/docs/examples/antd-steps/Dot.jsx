"use client";

import { Steps } from "antd";

const items = [
  { title: "Profile" },
  { title: "Billing" },
  { title: "Confirm" },
];

// `type="dot"`: a dot for each step in place of its number.
export default function Dot() {
  return (
    <Steps
      type="dot"
      current={1}
      items={items}
      style={{ width: "100%", maxWidth: 560 }}
    />
  );
}
