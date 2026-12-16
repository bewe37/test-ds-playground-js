"use client";

import { MoreOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";
import { Tooltip } from "@/components/Tooltip";

// A thing's More actions: a small ⋯ button with a tooltip, named for the thing. `title` names the sheet
// on a phone (“Actions for Untitled file”).
export default function MoreButton() {
  return (
    <Dropdown
      title="Untitled file"
      placement="bottomRight"
      menu={{
        items: [
          { key: "edit", label: "Edit" },
          { key: "share", label: "Share" },
          { key: "duplicate", label: "Duplicate" },
          { type: "divider" },
          { key: "delete", label: "Delete", danger: true },
        ],
      }}
    >
      <Tooltip title="More actions">
        <Button
          type="text"
          size="small"
          icon={<MoreOutlined />}
          aria-label="More actions for Untitled file"
        />
      </Tooltip>
    </Dropdown>
  );
}
