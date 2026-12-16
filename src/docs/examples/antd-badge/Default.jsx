"use client";

import { BellOutlined } from "@ant-design/icons";
import { Badge, Button } from "antd";

// A count on the control that opens what's new. The count is also in the button's name.
export default function Default() {
  return (
    <Badge count={3}>
      <Button icon={<BellOutlined />} aria-label="Notifications, 3 unread" />
    </Badge>
  );
}
