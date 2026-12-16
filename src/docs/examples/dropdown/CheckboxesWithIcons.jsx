"use client";

import { useState } from "react";
import { BellOutlined, MailOutlined, MessageOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

const channels = [
  { key: "email", icon: <MailOutlined />, label: "Email" },
  { key: "push", icon: <BellOutlined />, label: "Push notifications" },
  { key: "sms", icon: <MessageOutlined />, label: "Text message" },
];

// Toggles with an icon each: the icon keeps its place before the words, the tick goes at the end.
export default function CheckboxesWithIcons() {
  const [on, setOn] = useState({ email: true, push: true, sms: false });

  return (
    <Dropdown
      label="Notifications"
      menu={{
        items: [
          {
            type: "group",
            key: "notify",
            label: "Notify me by",
            children: channels.map((c) => ({ ...c, checked: on[c.key] })),
          },
        ],
        onClick: ({ key }) => setOn((s) => ({ ...s, [key]: !s[key] })),
      }}
    >
      <Button>Notifications</Button>
    </Dropdown>
  );
}
