"use client";

import { Table } from "antd";

const files = [
  {
    id: "f1",
    name: "Springboks vs New Zealand – Wide.mp4",
    resolution: "1080p",
    size: "2.4 GB",
  },
  {
    id: "f2",
    name: "Springboks vs New Zealand – Tight.mp4",
    resolution: "1080p",
    size: "2.1 GB",
  },
  {
    id: "f3",
    name: "Springboks vs New Zealand – End zone.mp4",
    resolution: "720p",
    size: "1.2 GB",
  },
];

const columns = [
  { title: "File", dataIndex: "name" },
  { title: "Resolution", dataIndex: "resolution", width: 120 },
  { title: "Size", dataIndex: "size", width: 100, align: "right" },
];

// Small, inside an expanded row (the Files page's exports): the same header tint and rounded corners,
// with tighter cells.
export default function ExportFiles() {
  return (
    <Table
      size="small"
      rowKey="id"
      columns={columns}
      dataSource={files}
      pagination={false}
    />
  );
}
