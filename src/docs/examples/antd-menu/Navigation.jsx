"use client";

import { useState } from "react";
import {
  CodeOutlined,
  DatabaseOutlined,
  HomeOutlined,
  PlaySquareOutlined,
  TagOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Menu, theme } from "antd";
import { useMode } from "@/app/providers";

const items = [
  { key: "home", icon: <HomeOutlined />, label: "Home" },
  { key: "matches", icon: <TrophyOutlined />, label: "Matches" },
  { key: "playlists", icon: <PlaySquareOutlined />, label: "Playlists" },
  { key: "code-sets", icon: <CodeOutlined />, label: "Code Sets" },
  {
    key: "tags",
    icon: <TagOutlined />,
    label: "Tags",
    children: [
      { key: "players", label: "Players" },
      { key: "teams", label: "Teams" },
      { key: "competitions", label: "Competitions" },
    ],
  },
  { key: "datasets", icon: <DatabaseOutlined />, label: "Datasets" },
];

// The Sidebar's menu on its own: inline, in the page's mode (theme="dark" in dark mode, as the Sidebar
// passes it), 38px rows 2px apart.
export default function Navigation() {
  const { token } = theme.useToken();
  const { mode } = useMode();
  const [selected, setSelected] = useState("matches");

  return (
    <nav
      aria-label="Main"
      style={{
        width: 256,
        borderRadius: token.borderRadiusLG,
        overflow: "hidden",
      }}
    >
      <Menu
        mode="inline"
        theme={mode}
        items={items}
        selectedKeys={[selected]}
        onClick={({ key }) => setSelected(key)}
        style={{ borderInlineEnd: "none", paddingBlock: 2 }}
      />
    </nav>
  );
}
