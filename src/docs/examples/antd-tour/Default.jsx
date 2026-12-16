"use client";

import { useRef, useState } from "react";
import { Button, Flex, Tour } from "antd";

export default function Default() {
  const editRef = useRef(null);
  const shareRef = useRef(null);
  const [open, setOpen] = useState(false);

  const steps = [
    {
      title: "Edit",
      description: "Change the title and description.",
      target: () => editRef.current,
    },
    {
      title: "Share",
      description: "Send others a link.",
      target: () => shareRef.current,
    },
  ];

  return (
    <Flex gap={8}>
      <Button ref={editRef}>Edit</Button>
      <Button ref={shareRef}>Share</Button>
      <Button type="primary" onClick={() => setOpen(true)}>
        Start tour
      </Button>
      <Tour open={open} onClose={() => setOpen(false)} steps={steps} />
    </Flex>
  );
}
