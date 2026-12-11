"use client";

import { PlusOutlined } from "@ant-design/icons";
import { Button, Table } from "antd";
import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/EmptyState";

const columns = [
  { title: "Name", dataIndex: "name" },
  { title: "Type", dataIndex: "type" },
  { title: "Last Updated", dataIndex: "updated" },
];

// No datasets at all: the table keeps its header, and its body holds an index drawer with its dividers
// and no cards. The page's toolbar already has the primary Add New Dataset, so this one is a default button.
export default function InATable() {
  const router = useRouter();

  return (
    <Table
      bordered
      rowKey="id"
      pagination={false}
      columns={columns}
      dataSource={[]}
      locale={{
        emptyText: (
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
  );
}
