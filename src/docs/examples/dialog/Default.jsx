"use client";

import { Button } from "antd";
import { useDialog } from "@/components/Dialog";

export default function Default() {
  // The hook gives the function and its holder; render the holder once, or nothing shows.
  const [dialog, modalHolder] = useDialog();

  // The action is the primary colour, and focus opens on it, so Enter does it.
  const open = () =>
    dialog({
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
