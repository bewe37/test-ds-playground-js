"use client";

import { useState } from "react";
import { Flex, Select } from "antd";

const teams = ["Crusaders", "Blues", "Chiefs", "Hurricanes", "Highlanders"].map(
  (team) => ({ value: team, label: team }),
);

// Several values: picked from a list (multiple), or typed and kept as chips (tags, with no list, as
// the app's option editors do). On an iPhone the field's text is 16px; the chips keep 14px.
export default function Multiple() {
  const [picked, setPicked] = useState(["Crusaders", "Blues"]);
  const [options, setOptions] = useState(["Dry", "Wet"]);

  return (
    <Flex vertical gap={16} style={{ width: 360 }}>
      <Flex vertical gap={8}>
        <label htmlFor="match-teams">Teams</label>
        <Select
          id="match-teams"
          mode="multiple"
          allowClear
          placeholder="The teams it has"
          options={teams}
          value={picked}
          onChange={setPicked}
        />
      </Flex>
      <Flex vertical gap={8}>
        <label htmlFor="weather-options">Options</label>
        <Select
          id="weather-options"
          mode="tags"
          open={false}
          suffixIcon={null}
          tokenSeparators={[","]}
          placeholder="Type an option and press Enter"
          value={options}
          onChange={setOptions}
        />
      </Flex>
    </Flex>
  );
}
