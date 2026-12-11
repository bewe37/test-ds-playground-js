"use client";

import { useState } from "react";
import {
  ArrowUpOutlined,
  BorderOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { Button, Flex, theme } from "antd";
import { ColorPicker } from "@/components/ColorPicker";
import { Tooltip } from "@/components/Tooltip";

const tools = [
  { key: "pen", label: "Pen", icon: <EditOutlined /> },
  { key: "arrow", label: "Arrow", icon: <ArrowUpOutlined rotate={45} /> },
  { key: "rect", label: "Rectangle", icon: <BorderOutlined /> },
];

// As the annotation card has it: after the drawing tools, a text button as tall as they are. Its grid
// opens above, out of the way of the frame being drawn on.
export default function InToolbar() {
  const { token } = theme.useToken();
  const [tool, setTool] = useState("pen");
  const [color, setColor] = useState("#FF4D4F");

  return (
    <Flex
      align="center"
      justify="center"
      gap={2}
      role="group"
      aria-label="Drawing"
    >
      {tools.map((t) => (
        <Tooltip key={t.key} title={t.label}>
          <Button
            type="text"
            icon={t.icon}
            aria-label={t.label}
            aria-pressed={tool === t.key}
            // The picked tool is filled, as the card's are.
            style={
              tool === t.key
                ? { background: token.colorFillSecondary }
                : undefined
            }
            onClick={() => setTool(t.key)}
          />
        </Tooltip>
      ))}
      <span
        aria-hidden
        style={{
          width: 1,
          height: 20,
          margin: "0 6px",
          background: token.colorSplit,
        }}
      />
      <ColorPicker value={color} onChange={setColor} />
    </Flex>
  );
}
