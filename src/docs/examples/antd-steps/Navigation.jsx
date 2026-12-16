"use client";

import { Steps } from "antd";

const items = [
  { title: "Profile" },
  { title: "Billing" },
  { title: "Confirm" },
];

// `type="navigation"`: the steps as tabs, the current one underlined.
export default function Navigation() {
  return (
    <Steps
      type="navigation"
      current={1}
      items={items}
      style={{ width: "100%", maxWidth: 560 }}
    />
  );
}
