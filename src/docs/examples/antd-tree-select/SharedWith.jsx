"use client";

import { useState } from "react";
import { Flex, TreeSelect } from "antd";

const squads = [
  {
    value: "coaches",
    title: "Coaches",
    children: [
      { value: "head-coach", title: "Head coach" },
      { value: "analysts", title: "Analysts" },
    ],
  },
  {
    value: "players",
    title: "Players",
    children: [
      { value: "forwards", title: "Forwards" },
      { value: "backs", title: "Backs" },
    ],
  },
];

// Who a playlist is shared with: whole groups or part of one. Each row has a checkbox; the tick is
// drawn in the colour that reads on the primary fill in both modes.
export default function SharedWith() {
  const [shared, setShared] = useState(["coaches", "forwards"]);
  const [open, setOpen] = useState(true);
  return (
    <Flex
      vertical
      gap={8}
      style={{ position: "relative", width: 360, minHeight: 300 }}
    >
      <label htmlFor="playlist-shared">Shared with</label>
      <TreeSelect
        id="playlist-shared"
        treeData={squads}
        value={shared}
        onChange={setShared}
        treeCheckable
        showCheckedStrategy={TreeSelect.SHOW_PARENT}
        treeDefaultExpandAll
        placeholder="Only you"
        style={{ width: 320 }}
        open={open}
        onOpenChange={setOpen}
        getPopupContainer={(field) => field.parentElement}
      />
    </Flex>
  );
}
