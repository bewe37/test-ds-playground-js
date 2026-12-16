"use client";

import { Button, message } from "antd";

// Something didn't happen: say what, so the person can try again.
export default function ErrorMessage() {
  const [toast, holder] = message.useMessage();
  return (
    <>
      <Button onClick={() => toast.error("Couldn’t save changes")}>Save</Button>
      {holder}
    </>
  );
}
