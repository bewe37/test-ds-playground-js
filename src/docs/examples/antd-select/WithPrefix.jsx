"use client";

import { Select } from "antd";

const orders = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "name", label: "Name" },
];

// `prefix`: words in the field, before the value, that say what it is.
export default function WithPrefix() {
  return (
    <Select
      prefix="Sort:"
      aria-label="Sort"
      defaultValue="newest"
      options={orders}
      style={{ width: "100%", maxWidth: 240 }}
    />
  );
}
