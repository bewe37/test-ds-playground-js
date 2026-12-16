"use client";

import {
  CopyOutlined,
  EditOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";
import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

// An `icon` before each label, to find an action at a glance.
export default function Icons() {
  return (
    <Dropdown
      label="Actions"
      menu={{
        items: [
          { key: "edit", icon: <EditOutlined />, label: "Edit" },
          { key: "share", icon: <ShareAltOutlined />, label: "Share" },
          { key: "duplicate", icon: <CopyOutlined />, label: "Duplicate" },
        ],
      }}
    >
      <Button>Open</Button>
    </Dropdown>
  );
}
