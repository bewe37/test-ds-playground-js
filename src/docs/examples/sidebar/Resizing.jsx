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

export default function Resizing() {
  const { token } = theme.useToken();
  const { mode } = useMode();
  const [collapsed, setCollapsed] = useState(false);
  // Kept when a resize ends, e.g. to remember it for next time.
  const [width, setWidth] = useState(240);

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
        width={width}
        minWidth={220}
        maxWidth={360}
        onWidthChange={setWidth}
        menuProps={{ selectedKeys: ["tags"] }}
        tenantName="ATP"
        datasetLabel="Demo"
        tenantColor="#6d28d9"
        tenantLogo={logo}
        userName="John McGinn"
      />
      <Flex
        vertical
        align="center"
        justify="center"
        gap={4}
        style={{ flex: 1, padding: token.padding, textAlign: "center" }}
      >
        <Typography.Text role="status">
          {collapsed ? "Collapsed" : `${width}px wide`}
        </Typography.Text>
        <Typography.Text type="secondary">
          Drag the sidebar’s right edge, or Tab to it and use the arrow keys.
          Flick it left to collapse it.
        </Typography.Text>
      </Flex>
    </Flex>
  );
}
