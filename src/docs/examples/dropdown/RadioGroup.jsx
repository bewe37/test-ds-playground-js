"use client";

import { useState } from "react";
import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

const positions = [
  { key: "top", label: "Top" },
  { key: "bottom", label: "Bottom" },
  { key: "right", label: "Right" },
];

// `{ type: "radio", value }` makes its children one choice, the picked one ticked at its end. Picking one
// closes the menu, and the button shows the choice.
export default function RadioGroup() {
  const [position, setPosition] = useState("bottom");

  return (
    <Dropdown
      label="Panel position"
      menu={{
        items: [
          {
            type: "radio",
            key: "position",
            label: "Panel position",
            value: position,
            children: positions,
          },
        ],
        onClick: ({ key }) => setPosition(key),
      }}
    >
      <Button>Panel: {positions.find((p) => p.key === position).label}</Button>
    </Dropdown>
  );
}
