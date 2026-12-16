"use client";

import { Cascader, Flex } from "antd";

const cities = [
  {
    value: "france",
    label: "France",
    children: [
      { value: "paris", label: "Paris" },
      { value: "lyon", label: "Lyon" },
    ],
  },
  {
    value: "spain",
    label: "Spain",
    children: [
      { value: "madrid", label: "Madrid" },
      { value: "barcelona", label: "Barcelona" },
    ],
  },
];

// One value at the end of a path: a country, then a city in it, one column each.
export default function Default() {
  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 280 }}>
      <label htmlFor="cascader-default">City</label>
      <Cascader
        id="cascader-default"
        options={cities}
        placeholder="Select a city"
      />
    </Flex>
  );
}
