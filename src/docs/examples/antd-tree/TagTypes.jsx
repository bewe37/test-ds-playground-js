"use client";

import { useState } from "react";
import { Tree } from "antd";

const tagTypes = [
  {
    key: "team",
    title: "Team",
    children: [
      { key: "player", title: "Player" },
      { key: "coach", title: "Coach" },
    ],
  },
  {
    key: "event",
    title: "Event",
    children: [
      { key: "shot", title: "Shot" },
      { key: "pass", title: "Pass" },
      { key: "tackle", title: "Tackle" },
    ],
  },
  { key: "venue", title: "Venue" },
];

// A dataset's tag types and the tags under them. Open and close a branch with its arrow or the arrow
// keys; the picked row is filled.
export default function TagTypes() {
  const [selected, setSelected] = useState(["shot"]);
  return (
    <Tree
      aria-label="Tag types"
      treeData={tagTypes}
      defaultExpandedKeys={["team", "event"]}
      selectedKeys={selected}
      onSelect={(keys) => keys.length && setSelected(keys)}
      style={{ width: 280 }}
    />
  );
}
