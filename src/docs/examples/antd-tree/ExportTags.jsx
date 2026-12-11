"use client";

import { useState } from "react";
import { Tree } from "antd";

const tags = [
  {
    key: "event",
    title: "Event",
    children: [
      { key: "shot", title: "Shot" },
      { key: "pass", title: "Pass" },
      { key: "tackle", title: "Tackle" },
    ],
  },
  {
    key: "phase",
    title: "Phase",
    children: [
      { key: "attack", title: "Attack" },
      { key: "defence", title: "Defence" },
    ],
  },
];

// Which tags go into an export. A checked parent checks its children; a part-checked one shows a dash.
// The tick is drawn in the colour that reads on the primary fill in both modes.
export default function ExportTags() {
  const [checked, setChecked] = useState(["shot", "tackle", "phase"]);
  return (
    <Tree
      aria-label="Tags to export"
      checkable
      selectable={false}
      treeData={tags}
      defaultExpandAll
      checkedKeys={checked}
      onCheck={setChecked}
      style={{ width: 280 }}
    />
  );
}
