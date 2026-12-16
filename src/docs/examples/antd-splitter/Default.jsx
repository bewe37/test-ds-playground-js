"use client";

import { Flex, Splitter, theme } from "antd";

// Two panes; drag the bar between them to give one more room.
export default function Default() {
  const { token } = theme.useToken();

  return (
    <Splitter
      style={{
        width: "100%",
        maxWidth: 480,
        height: 200,
        border: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
      }}
    >
      <Splitter.Panel>
        <Flex align="center" justify="center" style={{ height: "100%" }}>
          Left
        </Flex>
      </Splitter.Panel>
      <Splitter.Panel>
        <Flex align="center" justify="center" style={{ height: "100%" }}>
          Right
        </Flex>
      </Splitter.Panel>
    </Splitter>
  );
}
