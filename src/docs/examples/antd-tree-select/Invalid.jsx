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

// `status="error"`: still usable; the border turns red.
export default function Invalid() {
  return (
    <TreeSelect
      status="error"
      aria-label="Folder"
      placeholder="Select a folder"
      treeData={folders}
      style={{ width: "100%", maxWidth: 280 }}
    />
  );
}
