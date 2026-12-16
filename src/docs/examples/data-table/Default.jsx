"use client";

import { DataTable } from "@/components/DataTable";

const teams = [
  {
    id: "design",
    name: "Design",
    members: 6,
    description: "Screens, icons and the design system.",
  },
  {
    id: "engineering",
    name: "Engineering",
    members: 14,
    description: "The app, its servers and its tools.",
  },
  {
    id: "support",
    name: "Support",
    members: 4,
    description: "Answers questions from customers.",
  },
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
  // Last, cut to one line; below 768px it hides, leaving the name the room.
  {
    title: "Description",
    dataIndex: "description",
    ellipsis: true,
    responsive: ["md"],
  },
];

export default function Default() {
  return (
    <DataTable bordered rowKey="id" columns={columns} dataSource={teams} />
  );
}
