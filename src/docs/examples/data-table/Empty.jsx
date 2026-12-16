"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { DataTable } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";

const columns = [
  { title: "Name", dataIndex: "name" },
  { title: "Members", dataIndex: "members", width: 120 },
];

// No rows and nothing more to load: `locale.emptyText` fills the body.
export default function Empty() {
  return (
    <DataTable
      bordered
      rowKey="id"
      columns={columns}
      dataSource={[]}
      locale={{
        emptyText: (
          <EmptyState
            figure="drawer"
            title="No teams yet"
            description="Teams you create show here."
            action={<Button icon={<PlusOutlined />}>Create team</Button>}
          />
        ),
      }}
    />
  );
}
