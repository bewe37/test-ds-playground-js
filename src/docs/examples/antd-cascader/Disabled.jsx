"use client";

import { Cascader, Flex } from "antd";

// Can't be opened or focused; the path picked stays readable.
export default function Disabled() {
  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 280 }}>
      <label htmlFor="cascader-disabled">City</label>
      <Cascader
        id="cascader-disabled"
        options={[
          {
            value: "france",
            label: "France",
            children: [{ value: "paris", label: "Paris" }],
          },
        ]}
        value={["france", "paris"]}
        disabled
      />
    </Flex>
  );
}
