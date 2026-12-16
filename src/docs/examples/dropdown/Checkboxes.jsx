"use client";

import { useState } from "react";
import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

const options = [
  { key: "statusBar", label: "Status bar" },
  { key: "activityBar", label: "Activity bar" },
  { key: "panel", label: "Panel" },
];

// `checked` makes an item a toggle: a tick at its end when it’s on, and the menu stays open so several can
// be flipped. The tick is at the end, so the words of every row start in the same place, ticked or not.
export default function Checkboxes() {
  const [shown, setShown] = useState({
    statusBar: true,
    activityBar: false,
    panel: false,
  });

  return (
    <Dropdown
      label="View"
      menu={{
        items: options.map((o) => ({ ...o, checked: shown[o.key] })),
        onClick: ({ key }) => setShown((s) => ({ ...s, [key]: !s[key] })),
      }}
    >
      <Button>View</Button>
    </Dropdown>
  );
}
