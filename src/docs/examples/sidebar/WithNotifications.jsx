"use client";

import { useState } from "react";
import {
  CodeOutlined,
  DatabaseOutlined,
  DownloadOutlined,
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

// Who and what go in <strong>; the rest reads secondary.
const first = [
  {
    id: "n1",
    group: "Today",
    unread: true,
    mention: true,
    from: { name: "Amy Clarke" },
    message: (
      <>
        <strong>Amy Clarke</strong> mentioned you on{" "}
        <strong>Defence review</strong>
      </>
    ),
    meta: "2m · Defence review",
  },
  {
    id: "n2",
    group: "Earlier",
    icon: <DownloadOutlined />,
    message: (
      <>
        <strong>6 files</strong> are ready to download
      </>
    ),
    meta: "Yesterday · Files",
  },
];

export default function WithNotifications() {
  const { mode } = useMode();
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState(first);
  // Read one when it's opened, or all of them.
  const read = (id) =>
    setNotifications((all) =>
      all.map((n) =>
        id === undefined || n.id === id ? { ...n, unread: false } : n,
      ),
    );

  return (
    <div style={{ display: "flex", height: "100%" }}>
      <Sidebar
        items={navigation}
        theme={mode}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        menuProps={{ selectedKeys: ["home"] }}
        {...account}
        notifications={notifications}
        onNotificationOpen={(n) => read(n.id)}
        onMarkAllNotificationsRead={() => read()}
      />
    </div>
  );
}
