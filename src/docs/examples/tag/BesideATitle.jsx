"use client";

import { theme } from "antd";
import { Tag } from "@/components/Tag";
import { codingStatus } from "@/data/codingProgress";

// Home's match to pick up again: the tag follows the match's name, on its line, and wraps under it when
// there's no room.
export default function BesideATitle() {
  const { token } = theme.useToken();
  const status = codingStatus.coding;

  return (
    <div style={{ maxWidth: 420, marginInline: "auto" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "4px 8px",
          marginBottom: 2,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: token.fontSizeLG,
            lineHeight: token.lineHeightLG,
            fontWeight: token.fontWeightNormal ?? 500,
          }}
        >
          Springboks vs New Zealand
        </h3>
        <Tag tone={status.tone}>{status.label}</Tag>
      </div>
      <p
        style={{
          margin: 0,
          color: token.colorTextSecondary,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        Last coded 2 hours ago · Round 4 · Aug 22, 2026
      </p>
    </div>
  );
}
