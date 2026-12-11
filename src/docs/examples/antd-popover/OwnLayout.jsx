"use client";

import { useRef, useState } from "react";
import { SettingOutlined } from "@ant-design/icons";
import { Button, Flex, Popover, Switch, theme, Typography } from "antd";

const options = [
  { key: "autoplay", label: "Autoplay the next clip" },
  { key: "loop", label: "Loop the playlist" },
  { key: "comments", label: "Show comments on the video" },
];

// As the app's popovers are (the coding page's settings, the sidebar's notifications): opened by a click,
// with padding: 0 on the container so the content lays itself out. Focus moves into it on open, as Color
// Picker and the sidebar's bell do, since Tab from the button wouldn't reach it. No arrow, outlined.
export default function OwnLayout() {
  const { token } = theme.useToken();
  const [open, setOpen] = useState(false);
  const first = useRef(null);
  const [on, setOn] = useState({ autoplay: true, loop: false, comments: true });

  return (
    <Popover
      trigger="click"
      placement="bottomLeft"
      open={open}
      onOpenChange={setOpen}
      afterOpenChange={(visible) => visible && first.current?.focus()}
      styles={{ container: { padding: 0 } }}
      content={
        <Flex vertical style={{ width: 280 }}>
          <Typography.Text
            type="secondary"
            style={{
              padding: `${token.paddingSM}px ${token.padding}px 0`,
              fontSize: token.fontSizeSM,
            }}
          >
            Defence review
          </Typography.Text>
          <Flex vertical style={{ padding: token.paddingXS }}>
            {options.map((o, i) => (
              <Flex
                key={o.key}
                component="label"
                justify="space-between"
                align="center"
                style={{
                  padding: `${token.paddingXS}px ${token.paddingXS}px`,
                }}
              >
                {o.label}
                <Switch
                  ref={i === 0 ? first : undefined}
                  size="small"
                  checked={on[o.key]}
                  onChange={(checked) => setOn({ ...on, [o.key]: checked })}
                />
              </Flex>
            ))}
          </Flex>
        </Flex>
      }
    >
      <Button
        icon={<SettingOutlined />}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        Playlist settings
      </Button>
    </Popover>
  );
}
