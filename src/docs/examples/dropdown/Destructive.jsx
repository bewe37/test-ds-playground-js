"use client";

import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

// `danger` on an item: Delete in red, last, after a divider, apart from the actions that can be undone.
export default function Destructive() {
  return (
    <Dropdown
      label="Actions"
      menu={{
        items: [
          { key: "edit", label: "Edit" },
          { key: "share", label: "Share" },
          { key: "duplicate", label: "Duplicate" },
          { type: "divider" },
          { key: "delete", label: "Delete", danger: true },
        ],
      }}
    >
      <Button>Open</Button>
    </Dropdown>
  );
}
