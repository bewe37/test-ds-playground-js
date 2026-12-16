"use client";

import { Flex, Splitter, theme } from "antd";

// A panel with `collapsible` gets an arrow on the bar that folds it away, and back.
export default function Collapsible() {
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
      <Splitter.Panel collapsible>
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
