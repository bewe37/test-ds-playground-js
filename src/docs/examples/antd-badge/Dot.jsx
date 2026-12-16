"use client";

import { BellOutlined } from "@ant-design/icons";
import { Badge, Button } from "antd";

// Something's new, without a number. The dot has no text, so the button's name says it.
export default function Dot() {
  return (
    <Badge dot>
      <Button icon={<BellOutlined />} aria-label="Notifications, some unread" />
    </Badge>
  );
}
