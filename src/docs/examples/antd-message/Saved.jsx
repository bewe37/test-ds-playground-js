"use client";

import { Button, Flex, message } from "antd";

// The app's toasts: one hook per page, its holder rendered once. Success after a save or a delete,
// error when something didn't happen, info for what isn't there yet.
export default function Saved() {
  const [toast, holder] = message.useMessage();

  return (
    <Flex gap={8} wrap>
      <Button onClick={() => toast.success("Lions vs Sharks saved")}>
        Save match
      </Button>
      <Button onClick={() => toast.error("Couldn’t copy the link")}>
        Copy link
      </Button>
      <Button onClick={() => toast.info("Stream layouts aren’t built yet")}>
        Change layout
      </Button>
      {holder}
    </Flex>
  );
}
