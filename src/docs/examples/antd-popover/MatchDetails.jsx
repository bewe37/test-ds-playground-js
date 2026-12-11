"use client";

import { InfoCircleOutlined } from "@ant-design/icons";
import { Button, Flex, Popover, Typography } from "antd";

const details = [
  ["Kick-off", "Sat 14 Dec, 15:00"],
  ["Venue", "Kings Park"],
  ["Dataset", "Rugby union, 2025"],
];

// A popover with a title and content, on a click. Prism pads it 12px top and bottom and 16px at the
// sides, as Figma does, draws no arrow, and gives it the floating surfaces' outline and shadow.
export default function MatchDetails() {
  return (
    <Popover
      trigger="click"
      placement="bottomLeft"
      title="Lions vs Sharks"
      content={
        <Flex vertical gap={4} style={{ minWidth: 220 }}>
          {details.map(([label, value]) => (
            <Flex key={label} justify="space-between" gap={16}>
              <Typography.Text type="secondary">{label}</Typography.Text>
              <Typography.Text>{value}</Typography.Text>
            </Flex>
          ))}
        </Flex>
      }
    >
      <Button icon={<InfoCircleOutlined />}>Match details</Button>
    </Popover>
  );
}
