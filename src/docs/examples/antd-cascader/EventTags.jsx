"use client";

import { useState } from "react";
import { Cascader, Flex } from "antd";

const tagTypes = [
  {
    value: "event",
    label: "Event",
    children: [
      { value: "shot", label: "Shot" },
      { value: "pass", label: "Pass" },
      { value: "tackle", label: "Tackle" },
      { value: "turnover", label: "Turnover" },
    ],
  },
  {
    value: "phase",
    label: "Phase",
    children: [
      { value: "attack", label: "Attack" },
      { value: "defence", label: "Defence" },
    ],
  },
];

// Several tags for a playlist, across tag types, in the page rather than under a field (Cascader.Panel).
// Each option has a checkbox; the tick is drawn in the colour that reads on the primary fill in both modes.
export default function EventTags() {
  const [tags, setTags] = useState([
    ["event", "shot"],
    ["event", "turnover"],
    ["phase"],
  ]);
  return (
    <Flex vertical gap={8}>
      <span id="playlist-tags">Clips tagged</span>
      <Cascader.Panel
        aria-labelledby="playlist-tags"
        multiple
        options={tagTypes}
        value={tags}
        onChange={setTags}
      />
    </Flex>
  );
}
