"use client";

import { Button, message } from "antd";

// Press Save: a success message at the top of the screen, gone after 3 seconds. One hook per page,
// its holder rendered once, so the message takes Prism's theme.
export default function Default() {
  const [toast, holder] = message.useMessage();
  return (
    <>
      <Button onClick={() => toast.success("Changes saved")}>Save</Button>
      {holder}
    </>
  );
}
