"use client";

import { useState } from "react";
import {
  CodeOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  FolderOutlined,
  HomeOutlined,
  LogoutOutlined,
  PlaySquareOutlined,
  QuestionCircleOutlined,
  TagOutlined,
  TrophyOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Flex, Typography, theme } from "antd";
import {
  datasetFromKey,
  Sidebar,
  switchDatasetItem,
} from "@/components/Sidebar";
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

// Kept above the footer: Help opens the help site in a new tab.
const bottomNavigation = [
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

const initial = (letter) => (
  <span style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>{letter}</span>
);
const datasets = [
  { key: "demo", name: "Demo", color: "#6d28d9", logo: initial("D") },
  { key: "sandbox", name: "Sandbox", color: "#0f766e", logo: initial("S") },
];

const firstNotifications = [
  {
    id: "n1",
    group: "Today",
    unread: true,
    mention: true,
    from: { name: "Jordan M" },
    message: (
      <>
        <strong>Jordan M.</strong> mentioned you on{" "}
        <strong>Kolisi carry, short-side press</strong>
      </>
    ),
    meta: "2m · New Playlist",
  },
  {
    id: "n2",
    group: "Today",
    unread: true,
    icon: <DownloadOutlined />,
    message: (
      <>
        <strong>6 files</strong> from <strong>New Playlist</strong> are ready to
        download
      </>
    ),
    meta: "5m · New Playlist",
  },
  {
    id: "n3",
    group: "Earlier",
    from: { name: "Amy Clarke" },
    message: (
      <>
        <strong>Amy Clarke</strong> shared <strong>Defence review</strong> with
        you
      </>
    ),
    meta: "Yesterday · 12 clips · Can edit",
  },
];

export default function Navigation() {
  const { token } = theme.useToken();
  const { mode, setMode } = useMode();
  const [collapsed, setCollapsed] = useState(false);
  const [page, setPage] = useState("matches");
  const [current, setCurrent] = useState("demo");
  const [notifications, setNotifications] = useState(firstNotifications);
  const dataset = datasets.find((d) => d.key === current);
  const read = (id) =>
    setNotifications((all) =>
      all.map((n) =>
        id === undefined || n.id === id ? { ...n, unread: false } : n,
      ),
    );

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
        bottomItems={bottomNavigation}
        theme={mode}
        onThemeChange={setMode}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        menuProps={{ selectedKeys: [page], onClick: ({ key }) => setPage(key) }}
        // Who's signed in, and the dataset they're in.
        tenantName="ATP"
        userName="John McGinn"
        datasetLabel={dataset.name}
        tenantColor={dataset.color}
        tenantLogo={dataset.logo}
        userMenu={{
          items: [
            {
              key: "account",
              icon: <UserOutlined />,
              label: "Account settings",
            },
            switchDatasetItem(datasets, current),
            { type: "divider" },
            {
              key: "logout",
              icon: <LogoutOutlined />,
              label: "Log out",
              danger: true,
            },
          ],
          onClick: ({ key }) => {
            const picked = datasetFromKey(key);
            if (picked) setCurrent(picked);
          },
        }}
        notifications={notifications}
        onNotificationOpen={(n) => read(n.id)}
        onMarkAllNotificationsRead={() => read()}
      />
      <Flex vertical gap={4} style={{ flex: 1, padding: token.paddingLG }}>
        <Typography.Text strong>
          {navigation.find((n) => n.key === page).label}
        </Typography.Text>
        <Typography.Text type="secondary">In {dataset.name}</Typography.Text>
      </Flex>
    </Flex>
  );
}
