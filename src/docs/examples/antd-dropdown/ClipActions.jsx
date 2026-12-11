"use client";

import { useState } from "react";
import {
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  LinkOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { Button, Dropdown, Flex, Typography } from "antd";

const items = [
  { key: "rename", icon: <EditOutlined />, label: "Rename" },
  { key: "duplicate", icon: <CopyOutlined />, label: "Duplicate" },
  { key: "link", icon: <LinkOutlined />, label: "Copy link" },
  { type: "divider" },
  { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
];

// A menu of actions, opened by a click. Its items sit 12px in from its edge (4px round the list, 8px
// inside each item). Delete is danger: in dark mode, a lighter red that reads on the menu.
export default function ClipActions() {
  const [last, setLast] = useState(null);
  const playlist = "Defence review";

  return (
    <Flex vertical gap={8} align="center">
      <Flex align="center" gap={8}>
        <Typography.Text>{playlist}</Typography.Text>
        <Dropdown
          trigger={["click"]}
          placement="bottomRight"
          menu={{ items, onClick: ({ key }) => setLast(key) }}
        >
          <Button
            type="text"
            size="small"
            icon={<MoreOutlined />}
            aria-label={`More actions for ${playlist}`}
          />
        </Dropdown>
      </Flex>
      <Typography.Text type="secondary" aria-live="polite">
        {last ? `Picked: ${last}` : "Nothing picked yet"}
      </Typography.Text>
    </Flex>
  );
}
