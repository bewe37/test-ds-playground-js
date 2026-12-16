"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { DataTable } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";

const columns = [
  { title: "Name", dataIndex: "name" },
  { title: "Updated", dataIndex: "updated", width: 160 },
];

// In a table with no rows, as the app's lists use it: `locale.emptyText` fills the body, and `action` is
// the way to add the first. Move the pointer over the drawer: a divider stands up under it.
export default function Default() {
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
            title="No files yet"
            description="Files are what you upload and share, like a video or a PDF."
            action={<Button icon={<PlusOutlined />}>Add file</Button>}
          />
        ),
      }}
    />
  );
}
