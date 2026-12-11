"use client";

import { useId, useState } from "react";
import {
  CodeOutlined,
  DatabaseOutlined,
  HomeOutlined,
  TagOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Button, Typography, theme } from "antd";
import { AppShell } from "@/components/AppShell";
import { Sidebar } from "@/components/Sidebar";
import { useMode } from "@/app/providers";

const navigation = [
  { key: "home", icon: <HomeOutlined />, label: "Home" },
  { key: "matches", icon: <TrophyOutlined />, label: "Matches" },
  { key: "code-sets", icon: <CodeOutlined />, label: "Code Sets" },
  { key: "tags", icon: <TagOutlined />, label: "Tags" },
  { key: "datasets", icon: <DatabaseOutlined />, label: "Datasets" },
];

const codes = [
  {
    key: "carry",
    name: "Carry",
    about: "A player runs with the ball into contact.",
  },
  {
    key: "tackle",
    name: "Tackle",
    about: "A defender brings the ball carrier to ground.",
  },
  {
    key: "lineout",
    name: "Lineout",
    about: "Play restarts with a throw-in from touch.",
  },
  {
    key: "scrum",
    name: "Scrum",
    about: "The forwards bind and contest the ball.",
  },
  {
    key: "kick",
    name: "Kick in play",
    about: "The ball is kicked from hand during open play.",
  },
];

const logo = (
  <span style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>D</span>
);

export default function WithAside() {
  const { token } = theme.useToken();
  const id = useId();
  const { mode, setMode } = useMode();
  const [collapsed, setCollapsed] = useState(true);
  const [picked, setPicked] = useState("carry");
  const code = codes.find((c) => c.key === picked);

  return (
    <div style={{ position: "relative", height: "100%", overflow: "hidden" }}>
      <AppShell
        title={code.name}
        // The list the page's item is picked from: 280px beside the sidebar, scrolling on its own.
        aside={
          <nav
            aria-labelledby={`${id}-codes`}
            style={{ padding: token.padding }}
          >
            <Typography.Title
              id={`${id}-codes`}
              level={2}
              style={{
                fontSize: token.fontSizeLG,
                margin: `0 0 ${token.marginXS}px`,
              }}
            >
              Codes
            </Typography.Title>
            <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {codes.map((c) => (
                <li key={c.key}>
                  <Button
                    type="text"
                    block
                    aria-current={c.key === picked || undefined}
                    onClick={() => setPicked(c.key)}
                    style={{
                      justifyContent: "flex-start",
                      background:
                        c.key === picked
                          ? token.controlItemBgActive
                          : undefined,
                    }}
                  >
                    {c.name}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        }
        // On a phone, one at a time: here, the code picked.
        narrowShows="page"
        sidebar={
          <Sidebar
            items={navigation}
            theme={mode}
            onThemeChange={setMode}
            collapsed={collapsed}
            onCollapsedChange={setCollapsed}
            menuProps={{ selectedKeys: ["code-sets"] }}
            tenantName="ATP"
            datasetLabel="Demo"
            tenantColor="#6d28d9"
            tenantLogo={logo}
            userName="John McGinn"
          />
        }
      >
        <Typography.Paragraph type="secondary" style={{ margin: 0 }}>
          {code.about}
        </Typography.Paragraph>
      </AppShell>
    </div>
  );
}
