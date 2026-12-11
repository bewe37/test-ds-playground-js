"use client";

import { MenuUnfoldOutlined } from "@ant-design/icons";
import { Button, Flex } from "antd";
import { Tooltip } from "@/components/Tooltip";

const annotations = [
  {
    id: "a1",
    initials: "BW",
    time: "0:05",
    text: "Second defender commits too early.",
  },
  {
    id: "a2",
    initials: "JM",
    time: "0:12",
    text: "Watch the 12: he’s set before the ruck even forms, and that’s what lets them shoot up on the short side. Same picture at 41:25.",
  },
];

// placement picks the side (top by default); with no room there, it flips. Past 280px a label wraps,
// as an annotation's comment does under its marker on the timeline.
export default function Placement() {
  return (
    <Flex gap={12} align="center" justify="center">
      {annotations.map((a) => (
        <Tooltip key={a.id} title={a.text} placement="bottom">
          {/* The comment is in its name too: the tooltip itself isn't read out. */}
          <Button
            shape="circle"
            aria-label={`Annotation by ${a.initials} at ${a.time}: ${a.text}`}
          >
            {a.initials}
          </Button>
        </Tooltip>
      ))}
      <Tooltip title="Expand sidebar" placement="right">
        <Button
          type="text"
          icon={<MenuUnfoldOutlined />}
          aria-label="Expand sidebar"
        />
      </Tooltip>
    </Flex>
  );
}
