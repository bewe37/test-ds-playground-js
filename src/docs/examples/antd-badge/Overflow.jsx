"use client";

import { BellOutlined } from "@ant-design/icons";
import { Badge, Button } from "antd";

// Past overflowCount (99 by default), the count stops at 99+.
export default function Overflow() {
  return (
    <Badge count={120}>
      <Button icon={<BellOutlined />} aria-label="Notifications, 120 unread" />
    </Badge>
  );
}
