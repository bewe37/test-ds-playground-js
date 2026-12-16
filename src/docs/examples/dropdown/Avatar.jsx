"use client";

import { Avatar as AntdAvatar, Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

// The account menu from an avatar, as the sidebar's footer when it's collapsed to its rail. The avatar
// shows no name, so the button's name says whose it is.
export default function Avatar() {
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
      <Button
        type="text"
        shape="circle"
        aria-label="Account, John McGinn"
        icon={<AntdAvatar size={28}>JM</AntdAvatar>}
      />
    </Dropdown>
  );
}
