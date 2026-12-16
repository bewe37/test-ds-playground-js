"use client";

import { Button } from "antd";
import { useDialog } from "@/components/Dialog";

export default function Destructive() {
  const [dialog, modalHolder] = useDialog();

  // It can't be undone, so the action is red and named for what it does. Focus opens on Cancel.
  const remove = () =>
    dialog({
      title: "Delete this file?",
      content: "This can’t be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
    });

  return (
    <>
      <Button danger onClick={remove}>
        Delete
      </Button>
      {modalHolder}
    </>
  );
}
