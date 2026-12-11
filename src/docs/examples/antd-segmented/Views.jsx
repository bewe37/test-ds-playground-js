"use client";

import { useState } from "react";
import {
  AppstoreOutlined,
  MoonOutlined,
  SunOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { Flex, Segmented } from "antd";

// The switches the app puts in a toolbar: the player's view (Clip off until a clip is picked), the
// Playlists page's layout and the sidebar's theme, icon-only, each icon named for screen readers.
export default function Views() {
  const [view, setView] = useState("match");
  const [layout, setLayout] = useState("table");
  const [mode, setMode] = useState("light");

  return (
    <Flex gap={16} wrap align="center">
      <Segmented
        aria-label="View"
        value={view}
        onChange={setView}
        options={[
          { value: "match", label: "Full match" },
          { value: "clip", label: "Clip", disabled: true },
        ]}
      />
      <Segmented
        aria-label="Layout"
        value={layout}
        onChange={setLayout}
        options={[
          {
            value: "table",
            icon: <UnorderedListOutlined aria-label="Table" />,
            title: "Table",
          },
          {
            value: "grid",
            icon: <AppstoreOutlined aria-label="Thumbnails" />,
            title: "Thumbnails",
          },
        ]}
      />
      <Segmented
        size="small"
        aria-label="Theme"
        value={mode}
        onChange={setMode}
        options={[
          {
            value: "light",
            icon: <SunOutlined aria-label="Light" />,
            title: "Light",
          },
          {
            value: "dark",
            icon: <MoonOutlined aria-label="Dark" />,
            title: "Dark",
          },
        ]}
      />
    </Flex>
  );
}
