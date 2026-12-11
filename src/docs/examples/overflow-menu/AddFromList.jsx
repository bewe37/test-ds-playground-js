"use client";

import { useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Tag, Typography } from "antd";
import { OverflowMenu } from "@/components/OverflowMenu";

const tagTypes = [
  { id: "team", name: "Team" },
  { id: "player", name: "Player" },
  { id: "competition", name: "Competition" },
  { id: "venue", name: "Venue" },
];

export default function AddFromList() {
  const [added, setAdded] = useState(["team"]);
  const unused = tagTypes.filter((t) => !added.includes(t.id));

  const menu = {
    // Every type in use: one row that says so, and where to add more, rather than an empty menu.
    items: unused.length
      ? unused.map((t) => ({ key: t.id, label: t.name }))
      : [
          {
            key: "none",
            label: "Every tag type is in use. Add more in Tags.",
            disabled: true,
          },
        ],
    onClick: ({ key }) => setAdded((list) => [...list, key]),
  };

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12}>
        <Typography.Text strong>Tags</Typography.Text>
        <OverflowMenu title="Add a tag" placement="bottomRight" menu={menu}>
          <Button icon={<PlusOutlined />}>Add tag</Button>
        </OverflowMenu>
      </Flex>
      <Flex wrap gap={8}>
        {added.map((id) => (
          <Tag key={id}>{tagTypes.find((t) => t.id === id).name}</Tag>
        ))}
      </Flex>
    </Flex>
  );
}
