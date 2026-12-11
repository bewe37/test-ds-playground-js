"use client";

import { useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { Button, Flex, message, theme, Typography } from "antd";
import { useConfirm } from "@/components/ConfirmDialog";

const playlists = [
  { id: "p1", name: "Defence review", clips: 12 },
  { id: "p2", name: "Lineout calls", clips: 1 },
  { id: "p3", name: "Kick chase", clips: 0 },
];

export default function DeletePlaylist() {
  const { token } = theme.useToken();
  const [all, setAll] = useState(playlists);
  // The hook gives the function and its holder; render the holder once, or nothing shows.
  const [confirm, modalHolder] = useConfirm();
  const [toast, toastHolder] = message.useMessage();

  const remove = (playlist) =>
    confirm({
      title: `Delete ${playlist.name}?`,
      content: playlist.clips
        ? `Its ${playlist.clips} ${playlist.clips === 1 ? "clip goes" : "clips go"} with it. This can’t be undone.`
        : "This can’t be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: () => {
        setAll((list) => list.filter((p) => p.id !== playlist.id));
        toast.success(`${playlist.name} deleted`);
      },
    });

  return (
    <Flex vertical gap={12} style={{ width: 360, marginInline: "auto" }}>
      <ul
        aria-label="Playlists"
        style={{
          margin: 0,
          padding: 0,
          listStyle: "none",
          border: `1px solid ${token.colorBorderSecondary}`,
          borderRadius: token.borderRadiusLG,
        }}
      >
        {all.length === 0 && (
          <li style={{ padding: token.paddingSM }}>
            <Typography.Text type="secondary">No playlists</Typography.Text>
          </li>
        )}
        {all.map((playlist, i) => (
          <li
            key={playlist.id}
            style={{
              borderTop: i
                ? `1px solid ${token.colorBorderSecondary}`
                : undefined,
            }}
          >
            <Flex
              align="center"
              justify="space-between"
              style={{ padding: `${token.paddingXS}px ${token.paddingSM}px` }}
            >
              <Typography.Text>{playlist.name}</Typography.Text>
              <Button
                type="text"
                danger
                icon={<DeleteOutlined />}
                aria-label={`Delete ${playlist.name}`}
                onClick={() => remove(playlist)}
              />
            </Flex>
          </li>
        ))}
      </ul>
      {all.length < playlists.length && (
        <Button
          type="link"
          onClick={() => setAll(playlists)}
          style={{ alignSelf: "flex-start" }}
        >
          Bring them back
        </Button>
      )}
      {modalHolder}
      {toastHolder}
    </Flex>
  );
}
