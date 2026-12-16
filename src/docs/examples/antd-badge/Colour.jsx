"use client";

import { FilterOutlined } from "@ant-design/icons";
import { Badge, Button, theme } from "antd";

// A neutral dot, in the text colour, as the Datasets table marks a filter that's on.
export default function Colour() {
  const { token } = theme.useToken();
  return (
    <Badge dot color={token.colorText} offset={[-4, 4]}>
      <Button icon={<FilterOutlined />} aria-label="Filter, on" />
    </Badge>
  );
}
