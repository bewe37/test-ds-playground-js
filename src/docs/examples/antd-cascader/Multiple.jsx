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

// Several values, each option with a checkbox. A whole country ticked takes all its cities.
export default function Multiple() {
  return (
    <Flex vertical gap={8} style={{ width: "100%", maxWidth: 280 }}>
      <label htmlFor="cascader-multiple">Cities</label>
      <Cascader
        id="cascader-multiple"
        multiple
        options={cities}
        placeholder="Select cities"
      />
    </Flex>
  );
}
