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

export default function Disabled() {
  return (
    <TreeSelect
      disabled
      aria-label="Folder"
      placeholder="Select a folder"
      treeData={folders}
      style={{ width: "100%", maxWidth: 280 }}
    />
  );
}
