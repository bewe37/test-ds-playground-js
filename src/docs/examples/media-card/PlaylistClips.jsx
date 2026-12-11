"use client";

import { useState } from "react";
import { DeleteOutlined, ExpandAltOutlined } from "@ant-design/icons";
import { MediaCard } from "@/components/MediaCard";
import breakdown from "@/stories/assets/clips/breakdown.jpg";
import lineout from "@/stories/assets/clips/lineout.jpg";
import referee from "@/stories/assets/clips/referee.jpg";
import stadium from "@/stories/assets/clips/stadium.jpg";

const match = "Springboks vs New Zealand";
const amy = { name: "Amy Clarke" };
const john = { name: "John McGinn" };
const siya = { name: "Siya Kolisi" };
const rassie = { name: "Rassie Pienaar" };

const seed = [
  {
    id: "c1",
    title: "Kick-off receipt",
    thumbnail: referee.src,
    duration: "0:10",
    time: "0:12 · 1st half",
    commenters: [amy, john],
  },
  {
    id: "c2",
    title: "Lineout steal",
    thumbnail: lineout.src,
    duration: "0:14",
    time: "12:05 · 1st half",
    commenters: [siya],
  },
  {
    id: "c3",
    title: "Kolisi carry, short-side press",
    thumbnail: stadium.src,
    duration: "0:22",
    time: "39:47 · 1st half",
    commenters: [amy, john, siya, rassie],
  },
  {
    id: "c4",
    title: "Breakdown turnover",
    thumbnail: breakdown.src,
    duration: "0:12",
    time: "44:09 · 2nd half",
    commenters: [],
  },
];

const menuItems = [
  { key: "open", icon: <ExpandAltOutlined />, label: "Open clip" },
  { type: "divider" },
  { key: "delete", icon: <DeleteOutlined />, label: "Delete", danger: true },
];

export default function PlaylistClips() {
  const [clips, setClips] = useState(seed);
  const [playing, setPlaying] = useState("c3");
  const [selected, setSelected] = useState(["c2"]);

  return (
    // A list of cards: each one is an <li>, so a screen reader says how many there are.
    <ol
      aria-label="Clips"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        width: 440,
        maxWidth: "100%",
        margin: "0 auto",
        padding: 0,
        listStyle: "none",
      }}
    >
      {clips.map((clip, i) => (
        <MediaCard
          key={clip.id}
          as="li"
          title={clip.title}
          thumbnail={clip.thumbnail}
          duration={clip.duration}
          details={[match, clip.time]}
          index={i + 1}
          playing={playing === clip.id}
          selected={selected.includes(clip.id)}
          onSelectedChange={(on) =>
            setSelected((ids) =>
              on ? [...ids, clip.id] : ids.filter((id) => id !== clip.id),
            )
          }
          people={clip.commenters}
          peopleLabel={`Comments from ${clip.commenters.map((p) => p.name).join(", ")}`}
          menu={{
            items: menuItems,
            onClick: ({ key }) => {
              if (key === "delete")
                setClips((all) => all.filter((c) => c.id !== clip.id));
            },
          }}
          onClick={() => setPlaying(clip.id)}
        />
      ))}
    </ol>
  );
}
