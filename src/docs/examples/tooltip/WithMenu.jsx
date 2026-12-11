"use client";

import { useState } from "react";
import {
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { Button, Flex, Typography } from "antd";
import { OverflowMenu } from "@/components/OverflowMenu";
import { Tooltip } from "@/components/Tooltip";

const items = [
  { key: "rename", icon: <EditOutlined />, label: "Rename" },
  { key: "duplicate", icon: <CopyOutlined />, label: "Duplicate" },
  { type: "divider" },
  { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
];

// Tooltip sits between the menu and its button: the menu's handlers and ref pass through it to the button.
// Pressing the button puts the tooltip away, and it stays away while the pointer's still on it.
export default function WithMenu() {
  const [last, setLast] = useState(null);
  const match = "Lions vs Sharks";

  return (
    <Flex vertical gap={8} align="center">
      <Flex align="center" gap={8}>
        <Typography.Text>{match}</Typography.Text>
        <OverflowMenu
          title={match}
          menu={{ items, onClick: ({ key }) => setLast(key) }}
        >
          <Tooltip title="More actions">
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              aria-label={`More actions for ${match}`}
            />
          </Tooltip>
        </OverflowMenu>
      </Flex>
      <Typography.Text type="secondary" aria-live="polite">
        {last ? `Picked: ${last}` : "Nothing picked yet"}
      </Typography.Text>
    </Flex>
  );
}
