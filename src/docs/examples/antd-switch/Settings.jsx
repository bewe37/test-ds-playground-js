"use client";

import { useState } from "react";
import { Flex, Switch } from "antd";

// Settings that take effect at once: whether a match property must be filled in, and whether a tag
// detail shows in the table. In dark mode the handle is the dark on-primary colour, as a checkbox's
// tick is, so it reads on the light track.
export default function Settings() {
  const [required, setRequired] = useState(true);
  const [inTable, setInTable] = useState(false);
  const [filter, setFilter] = useState(true);

  return (
    <Flex vertical gap={16} style={{ width: 320 }}>
      <Flex justify="space-between" align="center">
        <label htmlFor="attendance-required">Required</label>
        <Switch
          id="attendance-required"
          checked={required}
          onChange={setRequired}
        />
      </Flex>
      <Flex justify="space-between" align="center">
        <span id="position-in-table">Show Position in the table</span>
        <Switch
          aria-labelledby="position-in-table"
          checked={inTable}
          onChange={setInTable}
        />
      </Flex>
      <Flex justify="space-between" align="center">
        <span id="team-filter">Filter by team</span>
        <Switch
          size="small"
          aria-labelledby="team-filter"
          checked={filter}
          onChange={setFilter}
        />
      </Flex>
    </Flex>
  );
}
