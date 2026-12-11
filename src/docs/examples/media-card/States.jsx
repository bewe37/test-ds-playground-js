"use client";

import { DeleteOutlined } from "@ant-design/icons";
import { Flex, Typography } from "antd";
import { MediaCard } from "@/components/MediaCard";
import stadium from "@/stories/assets/clips/stadium.jpg";

const card = {
  title: "Kolisi carry, short-side press",
  thumbnail: stadium.src,
  duration: "0:22",
  details: ["Springboks vs New Zealand", "39:47 · 1st half"],
  index: 3,
  people: [{ name: "Amy Clarke" }, { name: "John McGinn" }],
  peopleLabel: "Comments from Amy Clarke, John McGinn",
  menu: {
    items: [
      {
        key: "delete",
        icon: <DeleteOutlined />,
        label: "Delete",
        danger: true,
      },
    ],
  },
  onClick: () => {},
  onSelectedChange: () => {},
};

// `hovered` shows the hover look without a pointer, for previews like this one.
const states = [
  ["Default", {}],
  [
    "Hovered, draggable: the handle takes the number’s place",
    { hovered: true, draggable: true },
  ],
  ["Playing", { playing: true }],
  ["Selected", { selected: true }],
  [
    "No thumbnail yet",
    {
      thumbnail: undefined,
      title: "Untitled clip",
      details: ["80:02 · 2nd half"],
      people: [],
    },
  ],
];

export default function States() {
  return (
    <Flex
      vertical
      gap={12}
      style={{ width: 440, maxWidth: "100%", margin: "0 auto" }}
    >
      {states.map(([label, props]) => (
        <Flex key={label} vertical gap={4}>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {label}
          </Typography.Text>
          <MediaCard {...card} {...props} />
        </Flex>
      ))}
    </Flex>
  );
}
