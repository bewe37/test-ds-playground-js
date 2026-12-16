"use client";

import { AppstoreOutlined, UnorderedListOutlined } from "@ant-design/icons";
import { Segmented } from "antd";

// Icons alone: each icon is named for screen readers, and `title` names it on hover.
export default function IconOnly() {
  return (
    <Segmented
      aria-label="Layout"
      options={[
        {
          value: "list",
          icon: <UnorderedListOutlined aria-label="List" />,
          title: "List",
        },
        {
          value: "grid",
          icon: <AppstoreOutlined aria-label="Grid" />,
          title: "Grid",
        },
      ]}
    />
  );
}
