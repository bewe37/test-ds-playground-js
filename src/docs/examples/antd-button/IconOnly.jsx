"use client";

import { EditOutlined } from "@ant-design/icons";
import { Button } from "antd";

// An icon and no words: the aria-label is its name.
export default function IconOnly() {
  return <Button icon={<EditOutlined />} aria-label="Edit" />;
}
