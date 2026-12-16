"use client";

import { Button, message } from "antd";

// What isn't there, or is under way.
export default function Info() {
  const [toast, holder] = message.useMessage();
  return (
    <>
      <Button onClick={() => toast.info("Nothing to export yet")}>
        Export
      </Button>
      {holder}
    </>
  );
}
