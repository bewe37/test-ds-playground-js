"use client";

import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

// `disabled` on an item: it shows, greyed, but can't be picked or reached with the arrow keys.
export default function DisabledItem() {
  return (
    <Dropdown
      label="Actions"
      menu={{
        items: [
          { key: "edit", label: "Edit" },
          { key: "share", label: "Share", disabled: true },
          { key: "duplicate", label: "Duplicate" },
        ],
      }}
    >
      <Button>Open</Button>
    </Dropdown>
  );
}
