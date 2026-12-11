"use client";

import {
  CodeOutlined,
  DatabaseOutlined,
  HomeOutlined,
  PlaySquareOutlined,
  TagOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Table, theme } from "antd";
import { useMode } from "@/app/providers";

const navigation = [
  { key: "home", icon: <HomeOutlined />, label: "Home" },
  { key: "matches", icon: <TrophyOutlined />, label: "Matches" },
  { key: "playlists", icon: <PlaySquareOutlined />, label: "Playlists" },
  { key: "code-sets", icon: <CodeOutlined />, label: "Code Sets" },
  { key: "tags", icon: <TagOutlined />, label: "Tags" },
  { key: "datasets", icon: <DatabaseOutlined />, label: "Datasets" },
];

const datasets = [
  {
    id: "d1",
    name: "Rugby World Cup 2025",
    matches: 48,
    updated: "Oct 28, 2025",
  },
  { id: "d2", name: "Six Nations 2025", matches: 15, updated: "Mar 15, 2025" },
  {
    id: "d3",
    name: "Super Rugby Pacific",
    matches: 91,
    updated: "Jun 21, 2025",
  },
];

const columns = [
  { title: "Name", dataIndex: "name" },
  { title: "Matches", dataIndex: "matches", width: 120, align: "right" },
  { title: "Updated", dataIndex: "updated", width: 160 },
];

// The ground App Shell lays every page on: Layout's bodyBg, a step off the sidebar beside it and the
// table on it (#fafafa between white and white in light; #101012 between #0c0c0e and #161617 in dark).
export default function PageGround() {
  const { token } = theme.useToken();
  const { mode } = useMode();

  return (
    <Layout hasSider style={{ height: "100%" }}>
      <nav
        aria-label="Main"
        style={{
          width: 220,
          flexShrink: 0,
          borderInlineEnd: `${token.lineWidth}px solid ${token.colorSplit}`,
        }}
      >
        <Menu
          mode="inline"
          theme={mode}
          items={navigation}
          selectedKeys={["datasets"]}
          style={{ borderInlineEnd: "none", height: "100%", paddingBlock: 2 }}
        />
      </nav>
      <Layout.Content style={{ padding: token.paddingLG, overflow: "auto" }}>
        <h1
          style={{
            margin: `0 0 ${token.margin}px`,
            fontSize: token.fontSizeHeading4,
            lineHeight: token.lineHeightHeading4,
            fontWeight: token.fontWeightNormal ?? 500,
          }}
        >
          Datasets
        </h1>
        <Table
          bordered
          rowKey="id"
          columns={columns}
          dataSource={datasets}
          pagination={false}
        />
      </Layout.Content>
    </Layout>
  );
}
