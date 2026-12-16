"use client";

import { Button } from "antd";
import { useDialog } from "@/components/Dialog";

export default function TitleOnly() {
  const [dialog, modalHolder] = useDialog();

  // No `content`: the title says it all, then the buttons.
  const open = () =>
    dialog({ title: "Duplicate this file?", okText: "Duplicate" });

  return (
    <>
      <Button onClick={open}>Open</Button>
      {modalHolder}
    </>
  );
}
