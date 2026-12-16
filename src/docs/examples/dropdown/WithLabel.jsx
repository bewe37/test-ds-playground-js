"use client";

import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

// Groups under a heading: `{ type: "group", label, children }`. The heading names the rows; it can't be picked.
export default function WithLabel() {
  return (
    <Dropdown
      label="Options"
      menu={{
        items: [
          {
            type: "group",
            key: "account",
            label: "My account",
            children: [
              { key: "profile", label: "Profile" },
              { key: "billing", label: "Billing" },
              { key: "settings", label: "Settings" },
            ],
          },
          { type: "divider" },
          {
            type: "group",
            key: "team",
            label: "Team",
            children: [
              { key: "invite", label: "Invite people" },
              { key: "new-team", label: "New team" },
            ],
          },
        ],
      }}
    >
      <Button>Open</Button>
    </Dropdown>
  );
}
