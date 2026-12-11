"use client";

import { useState } from "react";
import { MinusCircleOutlined } from "@ant-design/icons";
import { Button, Flex, Popconfirm, Typography } from "antd";

// Popconfirm keeps its arrow, outlined to match the body, since it points at the action being
// confirmed. With no okText, its button says Confirm (Prism's locale), not antd's OK.
export default function RemoveClip() {
  const [removed, setRemoved] = useState(false);

  return (
    <Flex vertical gap={8} align="center">
      <Popconfirm
        title="Remove Lineout 3 from Defence review?"
        description="It stays in the match."
        placement="bottom"
        onConfirm={() => setRemoved(true)}
      >
        <Button icon={<MinusCircleOutlined />} disabled={removed}>
          Remove from playlist
        </Button>
      </Popconfirm>
      <Typography.Text type="secondary" aria-live="polite">
        {removed ? "Lineout 3 removed" : "Lineout 3 is in the playlist"}
      </Typography.Text>
    </Flex>
  );
}
