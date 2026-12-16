"use client";

import { useState } from "react";
import { DeleteOutlined, EditOutlined, MoreOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { DataTable } from "@/components/DataTable";
import { Dropdown } from "@/components/Dropdown";
import { Tooltip } from "@/components/Tooltip";

const teams = [
  { id: "design", name: "Design", members: 6 },
  { id: "engineering", name: "Engineering", members: 14 },
  { id: "support", name: "Support", members: 4 },
];

const items = [
  { key: "edit", icon: <EditOutlined />, label: "Edit" },
  { type: "divider" },
  { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
];

const hidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
};

export default function MoreMenu() {
  const [rows, setRows] = useState(teams);
  const remove = (id) => setRows((all) => all.filter((r) => r.id !== id));

  const columns = [
    { title: "Name", dataIndex: "name" },
    { title: "Members", dataIndex: "members", width: 120 },
    {
      // Last, 56px, its title hidden: table.css joins it to the column before.
      key: "actions",
      title: <span style={hidden}>Actions</span>,
      width: 56,
      align: "center",
      className: "table-actions",
      onCell: () => ({ style: { paddingBlock: 0 } }),
      render: (_, row) => (
        <Dropdown
          title={row.name}
          placement="bottomRight"
          menu={{
            items,
            onClick: ({ key }) => key === "delete" && remove(row.id),
          }}
        >
          <Tooltip title="More actions">
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              aria-label={`More actions for ${row.name}`}
            />
          </Tooltip>
        </Dropdown>
      ),
    },
  ];

  return <DataTable bordered rowKey="id" columns={columns} dataSource={rows} />;
}
