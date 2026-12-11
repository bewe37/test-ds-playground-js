"use client";

import { useState } from "react";
import { MoreOutlined } from "@ant-design/icons";
import { Button, Flex, Typography, theme } from "antd";
import { OverflowMenu } from "@/components/OverflowMenu";
import { Tooltip } from "@/components/Tooltip";
import { playlistMenuItems, playlists } from "@/data/playlists";

// One of yours (Open, Share, Duplicate, then Delete in red) and one shared with you (Open, Duplicate).
const shown = [
  playlists.find((p) => p.name === "Defence review"),
  playlists.find((p) => p.name === "Tuesday team meeting"),
];

export default function OwnAndShared() {
  const { token } = theme.useToken();
  const [last, setLast] = useState("");

  return (
    <Flex vertical gap={12}>
      <Flex gap={12}>
        {shown.map((playlist) => (
          <Flex
            key={playlist.id}
            align="center"
            gap={8}
            style={{
              flex: 1,
              padding: token.paddingSM,
              background: token.colorBgContainer,
              borderRadius: token.borderRadiusLG,
            }}
          >
            <Flex vertical style={{ flex: 1, minWidth: 0 }}>
              <Typography.Text>{playlist.name}</Typography.Text>
              <Typography.Text type="secondary">
                {playlist.sharedBy ? `Shared by ${playlist.sharedBy}` : "Yours"}{" "}
                · {playlist.clips} clips
              </Typography.Text>
            </Flex>
            <OverflowMenu
              title={playlist.name}
              placement="bottomRight"
              menu={{
                items: playlistMenuItems(playlist),
                onClick: ({ key }) =>
                  setLast(
                    `${key[0].toUpperCase()}${key.slice(1)}: ${playlist.name}`,
                  ),
              }}
            >
              <Tooltip title="More actions">
                <Button
                  size="small"
                  icon={<MoreOutlined />}
                  aria-label={`More actions for ${playlist.name}`}
                />
              </Tooltip>
            </OverflowMenu>
          </Flex>
        ))}
      </Flex>
      <Typography.Text type="secondary" role="status">
        {last}
      </Typography.Text>
    </Flex>
  );
}
