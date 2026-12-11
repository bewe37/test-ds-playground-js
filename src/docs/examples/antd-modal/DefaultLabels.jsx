"use client";

import { useState } from "react";
import { Button, Flex, Modal } from "antd";

// With no okText, Prism's locale names the buttons: Confirm on a dialog that asks, Done on one that
// only tells (modal.info, success, warning, error), never antd's OK.
export default function DefaultLabels() {
  const [open, setOpen] = useState(false);
  // The hook gives the methods and their holder; render the holder once, inside the theme.
  const [modal, holder] = Modal.useModal();

  return (
    <Flex gap={8} wrap>
      <Button onClick={() => setOpen(true)}>Export clips</Button>
      <Button
        onClick={() =>
          modal.info({
            title: "Export started",
            content: "We’ll tell you when Defence review is ready in Files.",
          })
        }
      >
        Show export status
      </Button>
      <Modal
        open={open}
        title="Export 12 clips?"
        onOk={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        width={400}
      >
        Defence review goes out as one video, 4:32 long.
      </Modal>
      {holder}
    </Flex>
  );
}
