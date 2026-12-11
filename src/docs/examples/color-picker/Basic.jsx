"use client";

import { useState } from "react";
import { Flex, Typography } from "antd";
import { ColorPicker, presetColors } from "@/components/ColorPicker";

// Open it, then arrow round the grid: each swatch says its name as you reach it. Enter or Space picks
// and closes; Esc closes without picking. Focus is back on the trigger either way.
export default function Basic() {
  const [color, setColor] = useState("#FADB14");
  const name = presetColors.find((c) => c.value === color)?.label;

  return (
    <Flex align="center" justify="center" gap={8}>
      <ColorPicker value={color} onChange={setColor} />
      <Typography.Text type="secondary">
        The next shape is drawn in {name}.
      </Typography.Text>
    </Flex>
  );
}
