"use client";

import { CloseOutlined } from "@ant-design/icons";
import { Button } from "antd";

// A round icon button, as a wizard's Close and the transport's Play are.
export default function Circle() {
  return <Button shape="circle" icon={<CloseOutlined />} aria-label="Close" />;
}
