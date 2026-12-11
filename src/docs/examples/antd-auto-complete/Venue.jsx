"use client";

import { useState } from "react";
import { AutoComplete, Flex } from "antd";

const venues = [
  "Apollo Projects Stadium",
  "Eden Park",
  "FMG Stadium Waikato",
  "Forsyth Barr Stadium",
  "Sky Stadium",
  "Stade de France",
];

// A free-text field that suggests what's been typed before: type “st” to see the venues that match.
// Its list is drawn with Select's tokens, so it gets Select's adjustments.
export default function Venue() {
  const [value, setValue] = useState("");
  const options = venues
    .filter((v) => v.toLowerCase().includes(value.trim().toLowerCase()))
    .map((v) => ({ value: v }));

  return (
    <Flex vertical gap={8} style={{ width: 320 }}>
      <label htmlFor="match-venue">Venue</label>
      <AutoComplete
        id="match-venue"
        placeholder="Where it was played"
        options={options}
        value={value}
        onChange={setValue}
      />
    </Flex>
  );
}
