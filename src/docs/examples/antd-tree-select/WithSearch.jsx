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

// `showSearch`: typing filters the tree by its rows' titles, keeping their branches.
export default function WithSearch() {
  return (
    <TreeSelect
      showSearch={{ treeNodeFilterProp: "title" }}
      aria-label="Folder"
      placeholder="Select a folder"
      treeData={folders}
      style={{ width: "100%", maxWidth: 280 }}
    />
  );
}
