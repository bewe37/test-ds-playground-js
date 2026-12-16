"use client";

import { DataTable } from "@/components/DataTable";

const teams = [
  { id: "design", name: "Design", members: 6 },
  { id: "engineering", name: "Engineering", members: 14 },
  { id: "support", name: "Support", members: 4 },
];

const columns = [
  { title: "Name", dataIndex: "name" },
  {
    title: "Members",
    dataIndex: "members",
    width: 120,
    render: (n) => (
      <span style={{ fontVariantNumeric: "tabular-nums" }}>{n}</span>
    ),
  },
];

export default function Small() {
  return (
    <DataTable
      bordered
      size="small"
      rowKey="id"
      columns={columns}
      dataSource={teams}
    />
  );
}
