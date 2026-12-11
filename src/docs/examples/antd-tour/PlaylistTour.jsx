"use client";

import { useRef, useState } from "react";
import {
  ExportOutlined,
  PlayCircleOutlined,
  ShareAltOutlined,
} from "@ant-design/icons";
import { Button, Flex, Tour, Typography } from "antd";

// A tour of a playlist's header. Each step's card is the elevated surface (white in light), with the
// floating surfaces' outline and shadow; its arrow is traced by the same 1px outline.
export default function PlaylistTour() {
  const exportRef = useRef(null);
  const shareRef = useRef(null);
  const playRef = useRef(null);
  const [open, setOpen] = useState(false);

  const steps = [
    {
      title: "Export",
      description: "Download the playlist as one video, for a team meeting.",
      target: () => exportRef.current,
    },
    {
      title: "Share",
      description: "Send coaches and players a link. They see it as you do.",
      target: () => shareRef.current,
    },
    {
      title: "Play all",
      description: "Plays every clip in order, from the first.",
      target: () => playRef.current,
    },
  ];

  return (
    <Flex vertical gap={16} align="center">
      <Flex align="center" gap={8}>
        <Typography.Text strong>Defence review</Typography.Text>
        <Button ref={exportRef} icon={<ExportOutlined />}>
          Export
        </Button>
        <Button ref={shareRef} icon={<ShareAltOutlined />}>
          Share
        </Button>
        <Button ref={playRef} type="primary" icon={<PlayCircleOutlined />}>
          Play all
        </Button>
      </Flex>
      <Button type="link" onClick={() => setOpen(true)}>
        Show me around
      </Button>
      <Tour open={open} onClose={() => setOpen(false)} steps={steps} />
    </Flex>
  );
}
