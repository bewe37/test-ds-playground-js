"use client";

import { Button } from "antd";
import { useDialog } from "@/components/Dialog";

export default function NoCloseButton() {
  const [dialog, modalHolder] = useDialog();

  // `closable: false` takes the close button away: Cancel and Esc are the ways out.
  const open = () =>
    dialog({
      closable: false,
      title: "Share this file?",
      content: "Everyone with the link can view it.",
      okText: "Share",
    });

  return (
    <>
      <Button onClick={open}>Open</Button>
      {modalHolder}
    </>
  );
}
