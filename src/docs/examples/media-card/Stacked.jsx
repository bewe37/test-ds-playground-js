"use client";

import { useState } from "react";
import { DeleteOutlined, ExpandAltOutlined } from "@ant-design/icons";
import { MediaCard } from "@/components/MediaCard";
import breakdown from "@/stories/assets/clips/breakdown.jpg";
import lineout from "@/stories/assets/clips/lineout.jpg";
import maul from "@/stories/assets/clips/maul.jpg";

const clips = [
  {
    id: "c2",
    title: "Lineout steal",
    thumbnail: lineout.src,
    duration: "0:14",
    time: "12:05 · 1st half",
  },
  {
    id: "c5",
    title: "Breakdown turnover",
    thumbnail: breakdown.src,
    duration: "0:12",
    time: "44:09 · 2nd half",
  },
  {
    id: "c7",
    title: "Maul try",
    thumbnail: maul.src,
    duration: "0:31",
    time: "61:47 · 2nd half",
  },
];

const menu = {
  items: [
    { key: "open", icon: <ExpandAltOutlined />, label: "Open clip" },
    { type: "divider" },
    { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
  ],
};

// Stacked, for a grid: the picture above the text. The checkbox shows over the picture on hover, and
// stays once it's ticked.
export default function Stacked() {
  const [playing, setPlaying] = useState("c5");
  const [selected, setSelected] = useState([]);

  return (
    <ul
      aria-label="Clips"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 16,
        margin: 0,
        padding: 0,
        listStyle: "none",
      }}
    >
      {clips.map((clip) => (
        <MediaCard
          key={clip.id}
          as="li"
          layout="stacked"
          title={clip.title}
          thumbnail={clip.thumbnail}
          duration={clip.duration}
          details={[clip.time]}
          playing={playing === clip.id}
          selected={selected.includes(clip.id)}
          onSelectedChange={(on) =>
            setSelected((ids) =>
              on ? [...ids, clip.id] : ids.filter((id) => id !== clip.id),
            )
          }
          menu={menu}
          onClick={() => setPlaying(clip.id)}
        />
      ))}
    </ul>
  );
}
