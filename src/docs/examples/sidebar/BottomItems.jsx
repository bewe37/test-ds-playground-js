"use client";

import { useState } from "react";
import {
  CodeOutlined,
  DatabaseOutlined,
  FolderOutlined,
  HomeOutlined,
  PlaySquareOutlined,
  QuestionCircleOutlined,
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

// Not a page of the app: kept above the footer, never selected.
const bottomItems = [
  {
    key: "help",
    icon: <QuestionCircleOutlined />,
    label: (
      <a
        href="https://help.example.com"
        target="_blank"
        rel="noopener noreferrer"
      >
        Help
      </a>
    ),
  },
];

export default function BottomItems() {
  const { mode } = useMode();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ display: "flex", height: "100%" }}>
      <Sidebar
        items={navigation}
        theme={mode}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        menuProps={{ selectedKeys: ["home"] }}
        {...account}
        bottomItems={bottomItems}
      />
    </div>
  );
}
