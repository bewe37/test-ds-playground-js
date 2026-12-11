"use client";

import { useState } from "react";
import { Button, Dropdown } from "antd";

const rates = [0.5, 1, 1.5, 2];

// A menu that keeps a choice, as the player's speed, size and hold menus do. The picked item takes the
// selected fill (#29292e in dark), and keeps it under the pointer rather than turning antd's blue.
export default function PlaybackSpeed() {
  const [rate, setRate] = useState(1);

  return (
    <Dropdown
      trigger={["click"]}
      menu={{
        items: rates.map((r) => ({ key: String(r), label: `${r}×` })),
        selectable: true,
        selectedKeys: [String(rate)],
        onClick: ({ key }) => setRate(Number(key)),
      }}
    >
      <Button type="text" aria-label={`Playback speed, ${rate}×`}>
        {rate}×
      </Button>
    </Dropdown>
  );
}
