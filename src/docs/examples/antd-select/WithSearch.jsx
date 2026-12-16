"use client";

import { Select } from "antd";

const countries = [
  "France",
  "Germany",
  "Ireland",
  "Italy",
  "Japan",
  "Spain",
  "United Kingdom",
  "United States",
].map((c) => ({ value: c, label: c }));

// `showSearch`: typing filters a long list by the options' labels.
export default function WithSearch() {
  return (
    <Select
      showSearch={{ optionFilterProp: "label" }}
      aria-label="Country"
      placeholder="Select a country"
      options={countries}
      style={{ width: "100%", maxWidth: 240 }}
    />
  );
}
