"use client";

import { useState } from "react";
import { Flex, Radio } from "antd";

const orders = [
  { value: "time", label: "Match time" },
  { value: "player", label: "By player" },
  { value: "tag", label: "By tag" },
];

// One choice from a few, all in view: the order a playlist's clips export in. In dark mode the dot
// is the dark on-primary colour on the light circle, so the picked option shows.
export default function Order() {
  const [order, setOrder] = useState("time");

  return (
    <Flex vertical gap={8}>
      <span id="export-order">Export clips in</span>
      <Radio.Group
        aria-labelledby="export-order"
        vertical
        options={orders}
        value={order}
        onChange={(e) => setOrder(e.target.value)}
      />
    </Flex>
  );
}
