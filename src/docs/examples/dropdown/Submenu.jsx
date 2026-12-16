"use client";

import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";

// An item with `children` opens a submenu beside it: less-used actions, one level down. On a phone it
// opens in place, under its row.
export default function Submenu() {
  return (
    <Dropdown
      label="File"
      menu={{
        items: [
          { key: "new-file", label: "New file" },
          { key: "new-folder", label: "New folder" },
          { type: "divider" },
          {
            key: "share",
            label: "Share",
            children: [
              { key: "email", label: "By email" },
              { key: "link", label: "Copy link" },
              { type: "divider" },
              { key: "more", label: "More options…" },
            ],
          },
          { key: "download", label: "Download" },
        ],
      }}
    >
      <Button>File</Button>
    </Dropdown>
  );
}
