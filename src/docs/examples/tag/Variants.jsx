"use client";

import { Flex, Typography } from "antd";
import { Tag } from "@/components/Tag";

// Filled says what state something is in, and changes as it does. Outlined says what something is: a
// team, a type, one of a set. Each row is one thing; its state comes last.
const matches = [
  {
    name: "Springboks vs New Zealand",
    teams: ["Springboks", "New Zealand"],
    status: { label: "Coding", tone: "info" },
  },
  {
    name: "Ireland vs France",
    teams: ["Ireland", "France"],
    status: { label: "Coded", tone: "success" },
  },
  {
    name: "Wales vs Italy",
    teams: ["Wales", "Italy"],
    status: { label: "Not started", tone: "neutral" },
  },
];

export default function Variants() {
  return (
    <Flex
      vertical
      gap={12}
      style={{ width: "100%", maxWidth: 560, marginInline: "auto" }}
    >
      {matches.map((match) => (
        <Flex key={match.name} align="center" gap={12} wrap>
          <Typography.Text strong style={{ flex: "1 1 200px" }}>
            {match.name}
          </Typography.Text>
          <Flex gap={4}>
            {match.teams.map((team) => (
              <Tag key={team} variant="outlined">
                {team}
              </Tag>
            ))}
          </Flex>
          <Tag tone={match.status.tone}>{match.status.label}</Tag>
        </Flex>
      ))}
    </Flex>
  );
}
