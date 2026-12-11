"use client";

import { DeleteOutlined, MoreOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Flex } from "antd";

// The types the app uses: primary for the page's main action, text for quiet ones beside it, link
// inside text, and danger for an action that destroys something.
export default function Types() {
  return (
    <Flex gap={8} wrap align="center">
      <Button type="primary" icon={<PlusOutlined />}>
        Create match
      </Button>
      <Button>Cancel</Button>
      <Button type="text">Discard</Button>
      <Button type="link">View dataset</Button>
      <Button type="primary" danger icon={<DeleteOutlined />}>
        Delete match
      </Button>
      <Button type="text" icon={<MoreOutlined />} aria-label="More actions" />
    </Flex>
  );
}
