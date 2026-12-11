"use client";

import { useState } from "react";
import { Flex, Typography } from "antd";
import { ColorPicker, presetColors } from "@/components/ColorPicker";

// Just the strong row, five to a row, opening below. The arrows still move by row: Down goes five on.
const strong = presetColors.slice(0, 10);

export default function FewerColours() {
  const [color, setColor] = useState("#4096FF");

  return (
    <Flex align="center" justify="center" gap={8}>
      <Typography.Text>Text colour</Typography.Text>
      <ColorPicker
        value={color}
        onChange={setColor}
        colors={strong}
        columns={5}
        label="Text colour"
        placement="bottom"
      />
    </Flex>
  );
}
