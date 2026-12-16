"use client";

import { useState } from "react";
import { Tree } from "@/components/Tree";

const tags = [
  { id: "team", parentId: null, label: "Team" },
  { id: "player", parentId: "team", label: "Player" },
  { id: "coach", parentId: "team", label: "Coach" },
];

// Pick a row: it's outlined, and stays selected until another is picked.
export default function Selected() {
  const [selectedId, setSelectedId] = useState("player");

  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <Tree
        label="Match tags"
        rootLabel="Match"
        items={tags}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </div>
  );
}
