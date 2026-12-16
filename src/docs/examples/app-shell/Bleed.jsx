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
import { Flex, Typography, theme } from "antd";
import { AppShell } from "@/components/AppShell";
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

export default function Bleed() {
  const { token } = theme.useToken();
  const { mode } = useMode();
  const [collapsed, setCollapsed] = useState(false);

  return (
    // The shell fills its box: in the app, the window; here, the docs' frame.
    <div style={{ height: "100%" }}>
      <AppShell
        bleed
        sidebar={
          <Sidebar
            items={navigation}
            theme={mode}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
            menuProps={{ selectedKeys: ["playlists"] }}
            {...account}
          />
        }
      >
        {/* No header, padding or max width: the workspace fills the room and scrolls itself. */}
        <Flex
          align="center"
          justify="center"
          style={{ flex: 1, background: token.colorBgContainer }}
        >
          <Typography.Text type="secondary">Workspace</Typography.Text>
        </Flex>
      </AppShell>
    </div>
  );
}
