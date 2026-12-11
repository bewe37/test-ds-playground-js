"use client";

import { useState } from "react";
import { Checkbox, Flex } from "antd";

const outcomes = ["Made", "Missed", "Blocked"];

// A code's details: which outcomes count as a success, and whether it has a receiver. In dark mode
// the tick is the dark on-primary colour on the light box, so a checked box isn't a blank square.
export default function Options() {
  const [success, setSuccess] = useState(["Made"]);
  const [receiver, setReceiver] = useState(true);
  const all = success.length === outcomes.length;

  return (
    <Flex vertical gap={12}>
      <Checkbox
        checked={all}
        indeterminate={success.length > 0 && !all}
        onChange={(e) => setSuccess(e.target.checked ? outcomes : [])}
      >
        Every outcome counts as success
      </Checkbox>
      <Checkbox.Group
        value={success}
        onChange={(values) =>
          setSuccess(outcomes.filter((o) => values.includes(o)))
        }
        options={outcomes}
        style={{ paddingInlineStart: 24 }}
      />
      <Checkbox
        checked={receiver}
        onChange={(e) => setReceiver(e.target.checked)}
      >
        Has a receiver
      </Checkbox>
    </Flex>
  );
}
