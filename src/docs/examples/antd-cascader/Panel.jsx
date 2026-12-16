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

// The columns in the page, with no field: the path picked is filled in each column.
export default function Panel() {
  return (
    <Flex vertical gap={8}>
      <span id="cascader-panel">City</span>
      <Cascader.Panel
        aria-labelledby="cascader-panel"
        options={cities}
        defaultValue={["france", "paris"]}
      />
    </Flex>
  );
}
