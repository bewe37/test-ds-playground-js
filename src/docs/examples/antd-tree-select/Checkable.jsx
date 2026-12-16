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

// `treeCheckable`: a checkbox on each row; ticking a branch ticks everything in it.
export default function Checkable() {
  return (
    <TreeSelect
      treeCheckable
      defaultValue={["documents"]}
      aria-label="Folder"
      placeholder="Select folders"
      treeData={folders}
      style={{ width: "100%", maxWidth: 280 }}
    />
  );
}
