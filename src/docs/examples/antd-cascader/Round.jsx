"use client";

import { useState } from "react";
import { Cascader, Flex } from "antd";

const competitions = [
  {
    value: "premier-league",
    label: "Premier League",
    children: [
      {
        value: "2024-25",
        label: "2024/25",
        children: [
          { value: "r28", label: "Round 28" },
          { value: "r29", label: "Round 29" },
          { value: "r30", label: "Round 30" },
        ],
      },
      {
        value: "2023-24",
        label: "2023/24",
        children: [{ value: "r38", label: "Round 38" }],
      },
    ],
  },
  {
    value: "super-rugby",
    label: "Super Rugby",
    children: [
      {
        value: "2025",
        label: "2025",
        children: [
          { value: "r5", label: "Round 5" },
          { value: "r6", label: "Round 6" },
        ],
      },
    ],
  },
];

// A match's round, picked through its competition and season, one column each. The path picked is
// filled in every column; the menu floats on the outlined surface every popup uses.
export default function Round() {
  const [round, setRound] = useState(["premier-league", "2024-25", "r29"]);
  const [open, setOpen] = useState(true);
  return (
    <Flex
      vertical
      gap={8}
      style={{ position: "relative", width: 480, minHeight: 260 }}
    >
      <label htmlFor="match-round">Round</label>
      <Cascader
        id="match-round"
        options={competitions}
        value={round}
        onChange={setRound}
        allowClear={false}
        style={{ width: 320 }}
        open={open}
        onOpenChange={setOpen}
        getPopupContainer={(field) => field.parentElement}
      />
    </Flex>
  );
}
