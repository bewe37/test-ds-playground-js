"use client";

import { useEffect, useState } from "react";
import { Button, Flex, Table } from "antd";
import { Tag } from "@/components/Tag";

const tones = {
  ready: "success",
  exporting: "info",
  failed: "error",
  expired: "neutral",
};

const start = [
  {
    id: "e1",
    name: "Springboks vs New Zealand · Tries",
    status: "exporting",
    progress: 45,
    files: 12,
    failed: 0,
  },
  {
    id: "e2",
    name: "Lineouts, Round 4",
    status: "failed",
    progress: 100,
    files: 8,
    failed: 2,
  },
  {
    id: "e3",
    name: "Ireland vs France · Scrums",
    status: "ready",
    progress: 100,
    files: 6,
    failed: 0,
  },
  {
    id: "e4",
    name: "Pre-season review",
    status: "expired",
    progress: 100,
    files: 21,
    failed: 0,
  },
];

/** Its status in words: how far it's got, how many failed. */
const statusText = (x) =>
  x.status === "exporting"
    ? `Exporting · ${x.progress}%`
    : x.status === "failed"
      ? `${x.failed} failed`
      : { ready: "Ready", expired: "Expired" }[x.status];

// An exports list's Status column: the tag counts up in place (its figures are tabular, so it keeps one
// width) and turns to Ready when the export is done.
export default function InATable() {
  const [rows, setRows] = useState(start);
  const running = rows.some((x) => x.status === "exporting");

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setRows((list) =>
        list.map((x) =>
          x.status !== "exporting"
            ? x
            : x.progress >= 95
              ? { ...x, status: "ready", progress: 100 }
              : { ...x, progress: x.progress + 5 },
        ),
      );
    }, 400);
    return () => clearInterval(timer);
  }, [running]);

  const columns = [
    { title: "Name", dataIndex: "name", ellipsis: true },
    {
      title: "Status",
      key: "status",
      width: 160,
      render: (_, x) => <Tag tone={tones[x.status]}>{statusText(x)}</Tag>,
    },
    {
      title: "Files",
      dataIndex: "files",
      width: 120,
      render: (files) => (
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{files}</span>
      ),
    },
  ];

  return (
    <Flex vertical gap={12}>
      <Table
        bordered
        rowKey="id"
        size="middle"
        pagination={false}
        columns={columns}
        dataSource={rows}
      />
      <Button
        style={{ alignSelf: "flex-start" }}
        disabled={running}
        onClick={() => setRows(start)}
      >
        Export again
      </Button>
    </Flex>
  );
}
