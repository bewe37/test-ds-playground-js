"use client";

import { Flex, Splitter, theme } from "antd";

// `orientation="vertical"`: the panes stack, and the bar between them drags up and down.
export default function Vertical() {
  const { token } = theme.useToken();

  return (
    <Splitter
      orientation="vertical"
      style={{
        width: "100%",
        maxWidth: 480,
        height: 240,
        border: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
      }}
    >
      <Splitter.Panel>
        <Flex align="center" justify="center" style={{ height: "100%" }}>
          Top
        </Flex>
      </Splitter.Panel>
      <Splitter.Panel>
        <Flex align="center" justify="center" style={{ height: "100%" }}>
          Bottom
        </Flex>
      </Splitter.Panel>
    </Splitter>
  );
}
