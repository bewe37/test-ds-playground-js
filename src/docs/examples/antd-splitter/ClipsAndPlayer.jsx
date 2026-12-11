"use client";

import { Flex, Splitter, theme } from "antd";

const clips = [
  "Lineout, 22m",
  "Scrum penalty",
  "Try, 64th minute",
  "Kick return",
  "Turnover at the ruck",
];

// A playlist's clips beside the player, the bar between them dragged to give one more room. Hovered,
// the bar takes the selected fill; dragged, the same fill (Figma's was blue).
export default function ClipsAndPlayer() {
  const { token } = theme.useToken();

  return (
    <Splitter
      style={{
        height: 280,
        width: "100%",
        maxWidth: 680,
        border: `${token.lineWidth}px solid ${token.colorBorderSecondary}`,
        borderRadius: token.borderRadiusLG,
        overflow: "hidden",
        background: token.colorBgContainer,
      }}
    >
      <Splitter.Panel defaultSize="40%" min="25%" max="60%">
        <ol
          aria-label="Clips"
          style={{ margin: 0, padding: token.paddingSM, listStyle: "none" }}
        >
          {clips.map((clip, i) => (
            <li
              key={clip}
              style={{
                display: "flex",
                gap: token.marginXS,
                paddingBlock: token.paddingXXS,
              }}
            >
              <span
                style={{
                  color: token.colorTextTertiary,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {i + 1}
              </span>
              {clip}
            </li>
          ))}
        </ol>
      </Splitter.Panel>
      <Splitter.Panel>
        <Flex
          align="center"
          justify="center"
          style={{
            height: "100%",
            background: token.colorFillTertiary,
            color: token.colorTextSecondary,
          }}
        >
          Springboks vs New Zealand · Wide
        </Flex>
      </Splitter.Panel>
    </Splitter>
  );
}
