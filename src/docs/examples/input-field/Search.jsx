"use client";

import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { Flex, Input } from "antd";

// The search fields the app uses: outlined with a clear button over a list, filled in the playlist
// panel (Prism's firmer 5% grey in light mode), and small in a coding page's head.
export default function Search() {
  const [playlists, setPlaylists] = useState("");
  const [clips, setClips] = useState("");
  const [events, setEvents] = useState("");

  return (
    <Flex vertical gap={16} style={{ width: 360 }}>
      <Input
        allowClear
        prefix={<SearchOutlined aria-hidden />}
        placeholder="Search playlists"
        aria-label="Search playlists"
        value={playlists}
        onChange={(e) => setPlaylists(e.target.value)}
      />
      <Input
        variant="filled"
        allowClear
        prefix={<SearchOutlined aria-hidden />}
        placeholder="Search clips, players or comments"
        aria-label="Search clips"
        value={clips}
        onChange={(e) => setClips(e.target.value)}
      />
      <Input
        size="small"
        allowClear
        prefix={<SearchOutlined aria-hidden />}
        placeholder="Search events"
        aria-label="Search events"
        value={events}
        onChange={(e) => setEvents(e.target.value)}
      />
    </Flex>
  );
}
