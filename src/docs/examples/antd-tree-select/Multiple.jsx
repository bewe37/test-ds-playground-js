"use client";

import { TreeSelect } from "antd";

const folders = [
  {
    value: "documents",
    title: "Documents",
    children: [
      { value: "invoices", title: "Invoices" },
      { value: "reports", title: "Reports" },
    ],
  },
  {
    value: "photos",
    title: "Photos",
    children: [
      { value: "holidays", title: "Holidays" },
      { value: "family", title: "Family" },
    ],
  },
];

// `multiple`: several items, kept as chips; any row can be picked, branch or leaf.
export default function Multiple() {
  return (
    <TreeSelect
      multiple
      defaultValue={["invoices", "photos"]}
      aria-label="Folder"
      placeholder="Select folders"
      treeData={folders}
      style={{ width: "100%", maxWidth: 280 }}
    />
  );
}
