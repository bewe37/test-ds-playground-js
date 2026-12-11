"use client";

import { Flex, Typography } from "antd";
import { Tag } from "@/components/Tag";

const tones = [
  { tone: "success", label: "Ready" },
  { tone: "info", label: "Exporting · 45%" },
  { tone: "warning", label: "Needs attention" },
  { tone: "error", label: "2 failed" },
  { tone: "neutral", label: "Expired" },
];

// The words say the state; the tone backs them up. Filled tints the pill; outlined colours the words and
// the line.
export default function Tones() {
  return (
    <Flex
      vertical
      gap={16}
      style={{ width: "fit-content", marginInline: "auto" }}
    >
      {["filled", "outlined"].map((variant) => (
        <Flex key={variant} gap={8} wrap align="center">
          <Typography.Text type="secondary" style={{ width: 72 }}>
            {variant === "filled" ? "Filled" : "Outlined"}
          </Typography.Text>
          {tones.map(({ tone, label }) => (
            <Tag key={tone} variant={variant} tone={tone}>
              {label}
            </Tag>
          ))}
        </Flex>
      ))}
    </Flex>
  );
}
