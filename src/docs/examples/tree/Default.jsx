"use client";

import { Tree } from "@/components/Tree";

const tags = [
  { id: "team", parentId: null, label: "Team" },
  { id: "player", parentId: "team", label: "Player" },
  { id: "coach", parentId: "team", label: "Coach" },
];

export default function Default() {
  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <Tree label="Match tags" rootLabel="Match" items={tags} />
    </div>
  );
}
