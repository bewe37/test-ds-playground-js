"use client";

import { useId, useState } from "react";
import {
  DatabaseOutlined,
  DeleteOutlined,
  HomeOutlined,
  PlaySquareOutlined,
  TagOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Button, Input, Typography, theme } from "antd";
import { AppShell } from "@/components/AppShell";
import { SectionCard } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";
import { Sidebar } from "@/components/Sidebar";
import { useMode } from "@/app/providers";

const navigation = [
  { key: "home", icon: <HomeOutlined />, label: "Home" },
  { key: "matches", icon: <TrophyOutlined />, label: "Matches" },
  { key: "playlists", icon: <PlaySquareOutlined />, label: "Playlists" },
  { key: "tags", icon: <TagOutlined />, label: "Tags" },
  { key: "datasets", icon: <DatabaseOutlined />, label: "Datasets" },
];

const logo = (
  <span style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>D</span>
);

export default function SettingsPage() {
  const { token } = theme.useToken();
  const id = useId();
  const { mode, setMode } = useMode();
  // Starts as a rail: the logo opens it back out.
  const [collapsed, setCollapsed] = useState(true);
  const [said, setSaid] = useState("");

  return (
    <div style={{ position: "relative", height: "100%", overflow: "hidden" }}>
      <AppShell
        title="Settings"
        onBack={() => setSaid("Back to Matches")}
        // A settings page's width: a form's, not the window's.
        maxWidth={1040}
        // Delete at the end of the title's line, as on every settings page.
        actions={
          <Button
            type="primary"
            danger
            icon={<DeleteOutlined />}
            onClick={() => setSaid("Asked to delete the match")}
          >
            Delete match
          </Button>
        }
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
        <SectionCard
          title="Basic information"
          description="Its name, and when it was played."
        >
          <InputField label="Name" htmlFor={`${id}-name`}>
            <Input id={`${id}-name`} defaultValue="Wales vs Italy" />
          </InputField>
        </SectionCard>
        <Typography.Text type="secondary" role="status">
          {said}
        </Typography.Text>
      </AppShell>
    </div>
  );
}
