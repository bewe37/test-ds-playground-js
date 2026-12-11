"use client";

import { useCallback, useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex } from "antd";
import { useRouter } from "next/navigation";
import { PageToolbar } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { DataTable, useInfiniteRows } from "@/components/DataTable";

const columns = [
  { title: "Name", dataIndex: "name" },
  { title: "Type", dataIndex: "type", responsive: ["md"] },
  { title: "Last Updated", dataIndex: "updated", responsive: ["md"] },
  { title: "Description", dataIndex: "description", responsive: ["md"] },
];

/** Stands in for the server, with no datasets yet. */
const fetchDatasets = () =>
  new Promise((resolve) =>
    setTimeout(() => resolve({ rows: [], total: 0 }), 400),
  );

// Before the first batch: antd's loading state, as tall as placeholderRows, not "No data". Then, with none
// at all, the Empty State and the way to add the first; a search that finds none says only that.
export default function NoneYet() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const fetchPage = useCallback(() => fetchDatasets(), []);
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(
    fetchPage,
    query,
  );

  return (
    <Flex vertical gap={16}>
      <PageToolbar
        search={{
          placeholder: "Search",
          value: query,
          onChange: (e) => setQuery(e.target.value),
        }}
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push("/datasets/new")}
          >
            Add New Dataset
          </Button>
        }
      />
      <DataTable
        bordered
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        placeholderRows={5}
        locale={{
          emptyText: query.trim() ? (
            <p style={{ margin: 0, paddingBlock: 24 }}>
              No datasets match “{query.trim()}”
            </p>
          ) : (
            <EmptyState
              figure="drawer"
              title="No datasets yet"
              description="A dataset sets up how a sport is coded: its tag types, what a session holds, and how coders work."
              action={
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => router.push("/datasets/new")}
                >
                  Add New Dataset
                </Button>
              }
            />
          ),
        }}
      />
    </Flex>
  );
}
