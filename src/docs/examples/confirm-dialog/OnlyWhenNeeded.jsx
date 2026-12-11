"use client";

import { useState } from "react";
import { Button, Flex, message, Table } from "antd";
import { useConfirm } from "@/components/ConfirmDialog";

const codeSets = [
  { id: "c1", name: "Rugby attack", codes: 14 },
  { id: "c2", name: "Set piece", codes: 1 },
  { id: "c3", name: "Untitled code set", codes: 0 },
];

const codesLabel = (n) => `${n} ${n === 1 ? "code" : "codes"}`;

// An empty code set goes straight away: there's nothing to lose. One with codes takes them with it, so ask.
export default function OnlyWhenNeeded() {
  const [all, setAll] = useState(codeSets);
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();

  const remove = (codeSet) => {
    const go = () => {
      setAll((list) => list.filter((c) => c.id !== codeSet.id));
      toast.success(`${codeSet.name} deleted`);
    };
    if (!codeSet.codes) return go();
    confirm({
      title: `Delete ${codeSet.name}?`,
      content: `Its ${codesLabel(codeSet.codes)} ${codeSet.codes === 1 ? "is" : "are"} deleted with it. This can’t be undone.`,
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: go,
    });
  };

  return (
    <Flex vertical gap={12} style={{ width: 480, marginInline: "auto" }}>
      <Table
        size="small"
        rowKey="id"
        pagination={false}
        dataSource={all}
        columns={[
          { title: "Name", dataIndex: "name" },
          { title: "Codes", dataIndex: "codes", width: 80 },
          {
            title: "Actions",
            key: "actions",
            width: 96,
            render: (_, codeSet) => (
              <Button
                size="small"
                danger
                aria-label={`Delete ${codeSet.name}`}
                onClick={() => remove(codeSet)}
              >
                Delete
              </Button>
            ),
          },
        ]}
      />
      {all.length < codeSets.length && (
        <Button
          type="link"
          onClick={() => setAll(codeSets)}
          style={{ alignSelf: "flex-start" }}
        >
          Bring them back
        </Button>
      )}
      {modalHolder}
      {toastHolder}
    </Flex>
  );
}
