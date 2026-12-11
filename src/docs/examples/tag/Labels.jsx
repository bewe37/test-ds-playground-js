"use client";

import { Flex, Typography } from "antd";
import { Tag } from "@/components/Tag";

const details = [
  { name: "Shot type", type: "Option", count: "4 options" },
  { name: "Defenders", type: "Tag", count: "Any number" },
  { name: "Where it happened", type: "Location", count: "From and to" },
];

// Outlined, for what something is. One label says a kind and what goes with it, joined by a middle dot;
// a set of labels (a match's teams) stays on one line, the ones that don't fit cut rather than wrapped.
export default function Labels() {
  return (
    <Flex
      vertical
      gap={20}
      style={{ width: "100%", maxWidth: 480, marginInline: "auto" }}
    >
      <Flex vertical gap={8}>
        {details.map((d) => (
          <Flex key={d.name} align="center" justify="space-between" gap={12}>
            <Typography.Text>{d.name}</Typography.Text>
            <Tag variant="outlined">{`${d.type} · ${d.count}`}</Tag>
          </Flex>
        ))}
      </Flex>
      <Flex align="center" justify="space-between" gap={12}>
        <Typography.Text>Rugby Championship</Typography.Text>
        <Flex
          gap={4}
          wrap={false}
          style={{ overflow: "hidden", maxWidth: 240 }}
        >
          {["Springboks", "New Zealand", "Australia", "Argentina"].map(
            (team) => (
              <Tag key={team} variant="outlined" style={{ flexShrink: 0 }}>
                {team}
              </Tag>
            ),
          )}
        </Flex>
      </Flex>
    </Flex>
  );
}
