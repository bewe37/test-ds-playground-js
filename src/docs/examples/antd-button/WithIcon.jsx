"use client";

import { ShareAltOutlined } from "@ant-design/icons";
import { Button } from "antd";

// An icon before the words, which still say what the button does.
export default function WithIcon() {
  return <Button icon={<ShareAltOutlined />}>Share</Button>;
}
