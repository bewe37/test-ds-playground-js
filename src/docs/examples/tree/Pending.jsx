"use client";

import { Tree } from "@/components/Tree";

// `pending`: being added. Outlined, and its row can't be opened yet.
const tags = [
  { id: "team", parentId: null, label: "Team" },
  { id: "player", parentId: "team", label: "Player" },
  { id: "coach", parentId: "team", label: "Coach", pending: true },
];

export default function Pending() {
  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <Tree label="Match tags" rootLabel="Match" items={tags} />
    </div>
  );
}
