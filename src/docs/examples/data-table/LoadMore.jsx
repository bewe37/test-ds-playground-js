"use client";

import { DataTable, useInfiniteRows } from "@/components/DataTable";

const teams = Array.from({ length: 60 }, (_, i) => ({
  id: i + 1,
  name: `Team ${i + 1}`,
  members: ((i * 7) % 15) + 2,
}));

/** Stands in for the server: the batch of 12 from offset, after a moment. */
const fetchTeams = (offset) =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          rows: teams.slice(offset, offset + 12),
          total: teams.length,
        }),
      400,
    ),
  );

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

// The area that scrolls: the next batch is asked for as its end comes within reach.
export default function LoadMore() {
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(
    fetchTeams,
    "teams",
  );

  return (
    <div style={{ height: 320, overflowY: "auto" }}>
      <DataTable
        bordered
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
      />
    </div>
  );
}
