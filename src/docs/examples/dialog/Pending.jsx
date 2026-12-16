"use client";

import { Button } from "antd";
import { useDialog } from "@/components/Dialog";

export default function Pending() {
  const [dialog, modalHolder] = useDialog();

  // `onOk` returns a promise: the action spins until it settles, then the dialog closes.
  const open = () =>
    dialog({
      title: "Share this file?",
      content: "Everyone with the link can view it.",
      okText: "Share",
      onOk: () => new Promise((resolve) => setTimeout(resolve, 2000)),
    });

  return (
    <>
      <Button onClick={open}>Open</Button>
      {modalHolder}
    </>
  );
}
