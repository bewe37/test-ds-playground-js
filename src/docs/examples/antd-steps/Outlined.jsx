"use client";

import { Steps } from "antd";

const items = [
  { title: "Profile" },
  { title: "Billing" },
  { title: "Confirm" },
];

// `variant="outlined"`: each step’s icon is ringed rather than filled.
export default function Outlined() {
  return (
    <Steps
      variant="outlined"
      current={1}
      items={items}
      style={{ width: "100%", maxWidth: 560 }}
    />
  );
}
