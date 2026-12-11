"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
  PlayCircleOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Button, Flex, Grid, Tag } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OverflowMenu } from "@/components/OverflowMenu";
import { PageToolbar } from "@/components/AppShell";
import { useConfirm } from "@/components/ConfirmDialog";
import { CellMeta, DataTable, useInfiniteRows } from "@/components/DataTable";
import { Tooltip } from "@/components/Tooltip";
import { TruncatedText } from "@/components/TruncatedText";
import { matchHref, matches, matchSettingsHref } from "@/data/matches";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});
const visuallyHidden = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
};

const menuItems = [
  { key: "open", icon: <PlayCircleOutlined />, label: "Open" },
  { key: "edit", icon: <EditOutlined />, label: "Edit" },
  { type: "divider" },
  { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
];

/** Stands in for the server: the batch of matches whose name or teams contain the query, from offset. */
function fetchMatches(all, query, offset, limit = 8) {
  const q = query.trim().toLowerCase();
  const found = all.filter(
    (m) =>
      !q ||
      [m.name, ...m.teams].some((field) => field.toLowerCase().includes(q)),
  );
  return new Promise((resolve) =>
    setTimeout(
      () =>
        resolve({
          rows: found.slice(offset, offset + limit),
          total: found.length,
        }),
      400,
    ),
  );
}

export default function MatchesList() {
  const router = useRouter();
  const [confirm, modalHolder] = useConfirm();
  // Under md, Date is hidden, so its header stops spanning the actions column.
  const wide = Grid.useBreakpoint().md !== false;
  const [all, setAll] = useState(matches);
  const [query, setQuery] = useState("");
  const fetchPage = useCallback(
    (offset) => fetchMatches(all, query, offset),
    [all, query],
  );
  // A new search starts the list over.
  const { rows, loading, hasMore, loadMore } = useInfiniteRows(
    fetchPage,
    query,
  );
  const current = useMemo(
    () => rows.filter((row) => all.some((m) => m.id === row.id)),
    [all, rows],
  );

  const act = (key, match) => {
    if (key === "open") router.push(matchHref(match));
    if (key === "edit") router.push(matchSettingsHref(match));
    if (key === "delete") {
      // Asks first: its streams, tags and clips go with it.
      confirm({
        title: `Delete ${match.name}?`,
        content:
          "Its streams, tags and clips are deleted with it. This can’t be undone.",
        okText: "Delete",
        okButtonProps: { danger: true },
        onOk: () => setAll((list) => list.filter((m) => m.id !== match.id)),
      });
    }
  };

  const columns = [
    {
      // Name first, never filtered: the search above finds by name.
      title: "Match",
      dataIndex: "name",
      ellipsis: { showTitle: false },
      render: (name, match) => (
        <>
          <Link
            href={matchHref(match)}
            className="table-link"
            onClick={(e) => e.stopPropagation()}
          >
            <TruncatedText>{name}</TruncatedText>
          </Link>
          {/* Below 768px the other columns hide, and their values show here. */}
          <CellMeta
            parts={[
              match.teams.join(" v "),
              match.round !== null ? `Round ${match.round}` : null,
              dateFormat.format(new Date(match.date)),
            ]}
          />
        </>
      ),
    },
    {
      title: "Teams",
      dataIndex: "teams",
      responsive: ["md"],
      render: (teams) => (
        <Flex gap={4} wrap={false} style={{ overflow: "hidden" }}>
          {teams.map((team) => (
            <Tag
              key={team}
              variant="outlined"
              style={{ marginInlineEnd: 0, flexShrink: 0 }}
            >
              {team}
            </Tag>
          ))}
        </Flex>
      ),
    },
    // A number in a 120px column, in tabular figures.
    {
      title: "Round",
      dataIndex: "round",
      width: 120,
      responsive: ["md"],
      render: (round) => (
        <span style={{ fontVariantNumeric: "tabular-nums" }}>{round}</span>
      ),
    },
    {
      title: "Date",
      dataIndex: "date",
      width: 180,
      responsive: ["md"],
      // Its header spans the actions column, whose own is hidden.
      colSpan: wide ? 2 : 1,
      onHeaderCell: () => ({
        className: wide ? "table-header-over-actions" : undefined,
      }),
      render: (date) => dateFormat.format(new Date(date)),
    },
    {
      key: "actions",
      title: <span style={visuallyHidden}>Actions</span>,
      colSpan: wide ? 0 : 1,
      width: 56,
      align: "center",
      className: "table-actions",
      // Its clicks (and its menu's) stay out of the row's own click.
      onCell: () => ({
        style: { paddingBlock: 0 },
        onClick: (e) => e.stopPropagation(),
      }),
      render: (_, match) => (
        <OverflowMenu
          title={match.name}
          placement="bottomRight"
          menu={{ items: menuItems, onClick: ({ key }) => act(key, match) }}
        >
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

  return (
    <Flex vertical gap={16}>
      <PageToolbar
        search={{
          placeholder: "Search matches",
          value: query,
          onChange: (e) => setQuery(e.target.value),
        }}
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => router.push("/matches/new")}
          >
            Create match
          </Button>
        }
      />
      {/* The area that scrolls: the table asks for the next batch as its end comes within reach. */}
      <div style={{ height: 420, overflowY: "auto" }}>
        <DataTable
          bordered
          rowKey="id"
          columns={columns}
          dataSource={current}
          loading={loading}
          hasMore={hasMore}
          onLoadMore={loadMore}
          placeholderRows={8}
          onRow={(match) => ({
            onClick: () => router.push(matchHref(match)),
            style: { cursor: "pointer" },
          })}
        />
      </div>
      {modalHolder}
    </Flex>
  );
}
