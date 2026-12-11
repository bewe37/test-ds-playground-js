"use client";

import { DeleteOutlined, EditOutlined, MoreOutlined } from "@ant-design/icons";
import { Button, Table, Tag } from "antd";
import Link from "next/link";
import { OverflowMenu } from "@/components/OverflowMenu";
import { Tooltip } from "@/components/Tooltip";

const matches = [
  {
    id: "m1",
    name: "Springboks vs New Zealand",
    teams: ["Springboks", "New Zealand"],
    round: "Final",
    date: "Oct 28, 2025",
  },
  {
    id: "m2",
    name: "England vs Argentina",
    teams: ["England", "Argentina"],
    round: "Bronze",
    date: "Oct 27, 2025",
  },
  {
    id: "m3",
    name: "Argentina vs New Zealand",
    teams: ["Argentina", "New Zealand"],
    round: "Semi-final",
    date: "Oct 20, 2025",
  },
  {
    id: "m4",
    name: "England vs Springboks",
    teams: ["England", "Springboks"],
    round: "Semi-final",
    date: "Oct 21, 2025",
  },
];

const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};

const teams = [...new Set(matches.flatMap((m) => m.teams))].sort();

const menuItems = [
  { key: "edit", icon: <EditOutlined />, label: "Edit" },
  { type: "divider" },
  { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
];

// As the app's tables are: bordered, the name a link to the match, a filter with checkboxes (its button
// says Apply), a tag on its own in a cell, and the row's More menu in an actions column with no line
// before it.
const columns = [
  {
    title: "Name",
    dataIndex: "name",
    render: (name, match) => (
      <Link href={`/coding/${match.id}`} className="table-link">
        {name}
      </Link>
    ),
  },
  {
    title: "Teams",
    dataIndex: "teams",
    filters: teams.map((team) => ({ text: team, value: team })),
    onFilter: (team, match) => match.teams.includes(team),
    render: (list) => list.join(", "),
  },
  {
    title: "Round",
    dataIndex: "round",
    width: 120,
    render: (round) => <Tag>{round}</Tag>,
  },
  { title: "Date", dataIndex: "date", width: 140 },
  {
    key: "actions",
    // Named for screen readers, not shown: each row's button says what it's for.
    title: <span style={visuallyHidden}>Actions</span>,
    width: 56,
    align: "center",
    className: "table-actions",
    render: (_, match) => (
      <OverflowMenu menu={{ items: menuItems }} title={match.name}>
        <Tooltip title="More actions">
          <Button
            type="text"
            size="small"
            icon={<MoreOutlined />}
            aria-label={`More actions for ${match.name}`}
          />
        </Tooltip>
      </OverflowMenu>
    ),
  },
];

export default function Matches() {
  return (
    <Table
      bordered
      rowKey="id"
      columns={columns}
      dataSource={matches}
      pagination={false}
    />
  );
}
