"use client";

import { BellOutlined, MessageOutlined } from "@ant-design/icons";
import { Badge, Button, Card, Flex } from "antd";

// Counts and a ribbon on status colours: their words are light in both modes (Figma's dark mode put
// near-black on the red).
export default function Counts() {
  return (
    <Flex gap={32} wrap align="center">
      <Badge count={3}>
        <Button icon={<BellOutlined />} aria-label="Notifications, 3 unread" />
      </Badge>
      <Badge count={128} overflowCount={99}>
        <Button icon={<MessageOutlined />} aria-label="Comments, 128 new" />
      </Badge>
      <Badge dot>
        <Button aria-label="Playlists, updated">Playlists</Button>
      </Badge>
      <Badge.Ribbon text="New">
        <Card size="small" style={{ width: 300 }}>
          Springboks vs New Zealand
        </Card>
      </Badge.Ribbon>
    </Flex>
  );
}
