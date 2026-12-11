"use client";

import { useState } from "react";
import { Flex, Slider } from "antd";

// A clip's lead-in, and the part of a match to search. Hover one: the filled part of the track steps
// to a darker grey (lighter in dark mode), not antd's blue.
export default function Padding() {
  const [leadIn, setLeadIn] = useState(3);
  const [minutes, setMinutes] = useState([20, 60]);

  return (
    <Flex vertical gap={16} style={{ width: 360 }}>
      <Flex vertical gap={4}>
        <span id="clip-lead-in">Lead-in before each clip</span>
        <Slider
          min={0}
          max={10}
          value={leadIn}
          onChange={setLeadIn}
          tooltip={{ formatter: (s) => `${s} s` }}
          ariaLabelledByForHandle="clip-lead-in"
          ariaValueTextFormatterForHandle={(s) => `${s} seconds`}
        />
      </Flex>
      <Flex vertical gap={4}>
        <span>Minutes</span>
        <Slider
          range
          min={0}
          max={80}
          value={minutes}
          onChange={setMinutes}
          tooltip={{ formatter: (m) => `${m}′` }}
          ariaLabelForHandle={["Minutes from", "Minutes to"]}
          ariaValueTextFormatterForHandle={(m) => `${m} minutes`}
        />
      </Flex>
    </Flex>
  );
}
