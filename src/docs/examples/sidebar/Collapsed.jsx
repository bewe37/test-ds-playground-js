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
import { Flex, Typography, theme } from "antd";
import { Sidebar } from "@/components/Sidebar";
import { useMode } from "@/app/providers";

const navigation = [
  { key: "home", icon: <HomeOutlined />, label: "Home" },
  { key: "matches", icon: <TrophyOutlined />, label: "Matches" },
  { key: "playlists", icon: <PlaySquareOutlined />, label: "Playlists" },
  { key: "code-sets", icon: <CodeOutlined />, label: "Code Sets" },
  { key: "tags", icon: <TagOutlined />, label: "Tags" },
  { key: "datasets", icon: <DatabaseOutlined />, label: "Datasets" },
];

const logo = (
  <span style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>D</span>
);

export default function Collapsed() {
  const { token } = theme.useToken();
  const { mode } = useMode();
  // A workspace (a playlist, a player) starts with the sidebar as a rail, to give the page the room.
  const [collapsed, setCollapsed] = useState(true);

  return (
    <Flex
      style={{
        height: "100%",
        overflow: "hidden",
        background: token.colorBgLayout,
      }}
    >
      <Sidebar
        items={navigation}
        theme={mode}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        menuProps={{ selectedKeys: ["playlists"] }}
        tenantName="ATP"
        datasetLabel="Demo"
        tenantColor="#6d28d9"
        tenantLogo={logo}
        userName="John McGinn"
      />
      <Flex align="center" justify="center" style={{ flex: 1 }}>
        <Typography.Text type="secondary" role="status">
          {collapsed
            ? "A rail: hover or Tab to the logo, then press it to open the sidebar."
            : "Open: Collapse sidebar, at the top, makes it a rail again."}
        </Typography.Text>
      </Flex>
    </Flex>
  );
}
