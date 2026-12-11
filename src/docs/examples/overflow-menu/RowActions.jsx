"use client";

import { useState } from "react";
import { MoreOutlined } from "@ant-design/icons";
import { Button, Flex, Typography, theme } from "antd";
import { OverflowMenu } from "@/components/OverflowMenu";
import { Tooltip } from "@/components/Tooltip";
import { matches, matchMenuItems } from "@/data/matches";

const done = {
  open: "Opened",
  edit: "Editing",
  share: "Shared",
  duplicate: "Duplicated",
  layout: "Stream layout for",
  delete: "Deleted",
};

export default function RowActions() {
  const { token } = theme.useToken();
  const [rows, setRows] = useState(() =>
    matches.filter((m) => m.teams.length).slice(0, 4),
  );
  const [last, setLast] = useState("");

  const act = (key, match) => {
    if (key === "delete")
      setRows((all) => all.filter((m) => m.id !== match.id));
    setLast(`${done[key]} ${match.name}`);
  };

  return (
    <Flex vertical gap={12}>
      <ul
        style={{
          margin: 0,
          padding: 0,
          listStyle: "none",
          background: token.colorBgContainer,
          borderRadius: token.borderRadiusLG,
        }}
      >
        {rows.map((match, i) => (
          <li
            key={match.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: token.marginXS,
              padding: `${token.paddingXS}px ${token.paddingSM}px`,
              borderTop: i
                ? `${token.lineWidth}px solid ${token.colorBorderSecondary}`
                : undefined,
            }}
          >
            <Typography.Text style={{ flex: 1 }}>{match.name}</Typography.Text>
            {/* The row's name is the sheet's name on a phone, and in the button's label. */}
            <OverflowMenu
              title={match.name}
              placement="bottomRight"
              menu={{
                items: matchMenuItems,
                onClick: ({ key }) => act(key, match),
              }}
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
          </li>
        ))}
      </ul>
      <Typography.Text type="secondary" role="status">
        {last}
      </Typography.Text>
    </Flex>
  );
}
