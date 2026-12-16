"use client";

import { useState } from "react";
import {
  CodeOutlined,
  DatabaseOutlined,
  FolderOutlined,
  HomeOutlined,
  PlaySquareOutlined,
  TagOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { theme } from "antd";
import { Sidebar } from "@/components/Sidebar";
import { useMode } from "@/app/providers";

const navigation = [
  { key: "home", icon: <HomeOutlined />, label: "Home" },
  { key: "matches", icon: <TrophyOutlined />, label: "Matches" },
  { key: "playlists", icon: <PlaySquareOutlined />, label: "Playlists" },
  { key: "code-sets", icon: <CodeOutlined />, label: "Code Sets" },
  { key: "tags", icon: <TagOutlined />, label: "Tags" },
  { key: "datasets", icon: <DatabaseOutlined />, label: "Datasets" },
  { key: "files", icon: <FolderOutlined />, label: "Files" },
];

// Who's signed in, and the dataset they're in: its initial, white on its colour.
function Initial() {
  const { token } = theme.useToken();
  const style = {
    color: "#fff",
    fontSize: token.fontSizeLG,
    fontWeight: token.fontWeightStrong,
  };
  return <span style={style}>D</span>;
}
const account = {
  tenantName: "ATP",
  datasetLabel: "Demo",
  tenantColor: "#6d28d9",
  tenantLogo: <Initial />,
  userName: "John McGinn",
};

export default function Resizing() {
  const { mode } = useMode();
  const [collapsed, setCollapsed] = useState(false);
  // Kept when a resize ends, e.g. to remember it for next time.
  const [width, setWidth] = useState(240);

  return (
    <div style={{ display: "flex", height: "100%" }}>
      <Sidebar
        items={navigation}
        theme={mode}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        menuProps={{ selectedKeys: ["home"] }}
        {...account}
        width={width}
        minWidth={220}
        maxWidth={360}
        onWidthChange={setWidth}
      />
    </div>
  );
}
