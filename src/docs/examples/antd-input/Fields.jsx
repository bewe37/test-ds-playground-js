"use client";

import { useState } from "react";
import { Flex, Input } from "antd";

// A match's settings: its name (marked as an error once it's emptied), a link to its video and a
// description that grows as it's written. Prism takes the 1px border out of the side padding, so the
// words sit 12px from the field's outer edge, as in Figma.
export default function Fields() {
  const [name, setName] = useState("Crusaders v Blues");
  const [video, setVideo] = useState("");
  const [description, setDescription] = useState("");
  const missing = !name.trim();

  return (
    <Flex vertical gap={16} style={{ width: 360 }}>
      <Flex vertical gap={8}>
        <label htmlFor="match-name">Name</label>
        <Input
          id="match-name"
          value={name}
          status={missing ? "error" : undefined}
          aria-invalid={missing || undefined}
          onChange={(e) => setName(e.target.value)}
        />
      </Flex>
      <Flex vertical gap={8}>
        <label htmlFor="match-video">Video</label>
        <Input
          id="match-video"
          placeholder="Paste a link to the video"
          value={video}
          onChange={(e) => setVideo(e.target.value)}
        />
      </Flex>
      <Flex vertical gap={8}>
        <label htmlFor="match-description">Description</label>
        <Input.TextArea
          id="match-description"
          placeholder="What it’s for, and who codes it"
          autoSize={{ minRows: 2, maxRows: 6 }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Flex>
    </Flex>
  );
}
