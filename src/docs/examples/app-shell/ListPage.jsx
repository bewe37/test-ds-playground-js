"use client";

import { useState } from "react";
import {
  CodeOutlined,
  DatabaseOutlined,
  HomeOutlined,
  PlaySquareOutlined,
  PlusOutlined,
  TagOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Button, Flex, Typography, theme } from "antd";
import { AppShell, PageToolbar } from "@/components/AppShell";
import { Sidebar } from "@/components/Sidebar";
import { matches } from "@/data/matches";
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

export default function ListPage() {
  const { token } = theme.useToken();
  const { mode, setMode } = useMode();
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const shown = matches
    .filter(
      (m) =>
        m.teams.length &&
        m.name.toLowerCase().includes(query.trim().toLowerCase()),
    )
    .slice(0, 5);

  return (
    // The shell fills its box: in the app, the whole window; here, the docs' frame.
    <div style={{ position: "relative", height: "100%", overflow: "hidden" }}>
      <AppShell
        title="Matches"
        description="Every match you’ve recorded, with its teams and round."
        sidebar={
          <Sidebar
            items={navigation}
            theme={mode}
            onThemeChange={setMode}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
            menuProps={{ selectedKeys: ["matches"] }}
            tenantName="ATP"
            datasetLabel="Demo"
            tenantColor="#6d28d9"
            tenantLogo={logo}
            userName="John McGinn"
          />
        }
      >
        {/* First among the children: search, then the page's one action. */}
        <PageToolbar
          search={{
            placeholder: "Search matches",
            value: query,
            onChange: (e) => setQuery(e.target.value),
          }}
          actions={
            <Button type="primary" icon={<PlusOutlined />}>
              Create match
            </Button>
          }
        />
        <Flex
          vertical
          style={{
            background: token.colorBgContainer,
            borderRadius: token.borderRadiusLG,
          }}
        >
          {shown.map((m, i) => (
            <Flex
              key={m.id}
              justify="space-between"
              gap={token.marginXS}
              style={{
                padding: `${token.paddingXS}px ${token.paddingSM}px`,
                borderTop: i
                  ? `${token.lineWidth}px solid ${token.colorBorderSecondary}`
                  : undefined,
              }}
            >
              <Typography.Text ellipsis>{m.name}</Typography.Text>
              <Typography.Text type="secondary">
                {m.round ? `Round ${m.round}` : "—"}
              </Typography.Text>
            </Flex>
          ))}
          {shown.length === 0 && (
            <Typography.Text
              type="secondary"
              style={{ padding: token.paddingSM }}
            >
              No matches found.
            </Typography.Text>
          )}
        </Flex>
      </AppShell>
    </div>
  );
}
