"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex } from "antd";

// Small, middle (the default) and large. Prism takes the 1px border out of the side padding, so 12px
// in Figma is 12px from the button's outer edge here too.
export default function Sizes() {
  return (
    <Flex gap={8} wrap align="center">
      <Button size="small" icon={<PlusOutlined />}>
        Add code
      </Button>
      <Button icon={<PlusOutlined />}>Add code</Button>
      <Button size="large" icon={<PlusOutlined />}>
        Add code
      </Button>
    </Flex>
  );
}
