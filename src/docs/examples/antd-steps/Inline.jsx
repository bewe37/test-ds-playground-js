"use client";

import { Steps } from "antd";

const items = [
  { title: "Profile" },
  { title: "Billing" },
  { title: "Confirm" },
];

// `type="inline"`: a compact row of dots, the titles under them.
export default function Inline() {
  return (
    <Steps
      type="inline"
      current={1}
      items={items}
      style={{ width: "100%", maxWidth: 560 }}
    />
  );
}
