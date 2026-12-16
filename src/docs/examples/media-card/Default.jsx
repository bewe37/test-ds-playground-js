"use client";

import { useState } from "react";
import {
  CopyOutlined,
  DeleteOutlined,
  ExpandAltOutlined,
} from "@ant-design/icons";
import { MediaCard } from "@/components/MediaCard";
import lineout from "@/stories/assets/clips/lineout.jpg";

const menu = {
  items: [
    { key: "open", icon: <ExpandAltOutlined />, label: "Open" },
    { key: "duplicate", icon: <CopyOutlined />, label: "Duplicate" },
    { type: "divider" },
    { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
  ],
};

// A clip in a playlist: its checkbox, its number in the list, its picture with the duration over the
// corner, its title, where and when it's from, and More at the end. Pressing anywhere else on it runs
// `onClick`: in the app, it plays the clip.
export default function Default() {
  const [selected, setSelected] = useState(false);
  return (
    <div style={{ width: "100%", maxWidth: 440 }}>
      <MediaCard
        title="Lineout steal"
        thumbnail={lineout.src}
        duration="0:14"
        details={["Springboks vs New Zealand", "12:05 · 1st half"]}
        onClick={() => {}}
        index={1}
        selected={selected}
        onSelectedChange={setSelected}
        menu={menu}
      />
    </div>
  );
}
