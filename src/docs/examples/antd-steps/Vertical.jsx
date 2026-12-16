"use client";

import { Steps } from "antd";

const items = [
  { title: "Profile" },
  { title: "Billing" },
  { title: "Confirm" },
];

// `orientation="vertical"`: the steps run down the page.
export default function Vertical() {
  return (
    <Steps
      orientation="vertical"
      current={1}
      items={items}
      style={{ width: "100%", maxWidth: 560 }}
    />
  );
}
