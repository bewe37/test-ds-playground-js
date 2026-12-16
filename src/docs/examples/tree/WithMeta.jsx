"use client";

import { Tree } from "@/components/Tree";

// `meta`: quieter text after the label, a short fact about the item.
const tags = [
  { id: "team", parentId: null, label: "Team", meta: "Exactly 2" },
  {
    id: "player",
    parentId: "team",
    label: "Player",
    meta: "Up to 15 per team",
  },
  { id: "coach", parentId: "team", label: "Coach", meta: "Exactly 1 per team" },
];

export default function WithMeta() {
  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <Tree label="Match tags" rootLabel="Match" items={tags} />
    </div>
  );
}
