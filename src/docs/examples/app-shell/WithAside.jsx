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
import { Button, theme } from "antd";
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

const codes = ["Carry", "Tackle", "Kick"];

export default function WithAside() {
  const { token } = theme.useToken();
  const { mode } = useMode();
  const [collapsed, setCollapsed] = useState(false);
  const [picked, setPicked] = useState("Carry");
  return (
    // The shell fills its box: in the app, the window; here, the docs' frame.
    <div style={{ height: "100%" }}>
      <AppShell
        title={picked}
        // The list the page's item is picked from: 280px, scrolling on its own.
        aside={
          <nav aria-label="Codes" style={{ padding: token.padding }}>
            {codes.map((code) => (
              <Button
                key={code}
                type="text"
                block
                aria-current={code === picked || undefined}
                onClick={() => setPicked(code)}
                style={{
                  justifyContent: "flex-start",
                  background:
                    code === picked ? token.controlItemBgActive : undefined,
                }}
              >
                {code}
              </Button>
            ))}
          </nav>
        }
        sidebar={
          <Sidebar
            items={navigation}
            theme={mode}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
            menuProps={{ selectedKeys: ["code-sets"] }}
            {...account}
          />
        }
      />
    </div>
  );
}
