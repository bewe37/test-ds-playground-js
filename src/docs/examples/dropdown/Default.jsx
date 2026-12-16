"use client";

import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

// A button that opens a short list of actions; a divider sets Log out apart.
export default function Default() {
  return (
    <Dropdown
      label="Account"
      menu={{
        items: [
          { key: "profile", label: "Profile" },
          { key: "billing", label: "Billing" },
          { key: "settings", label: "Settings" },
          { type: "divider" },
          { key: "logout", label: "Log out" },
        ],
      }}
    >
      <Button>Open</Button>
    </Dropdown>
  );
}
