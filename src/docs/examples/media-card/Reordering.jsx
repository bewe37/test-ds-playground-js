"use client";

import { useState } from "react";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { MediaCard } from "@/components/MediaCard";
import maul from "@/stories/assets/clips/maul.jpg";
import referee from "@/stories/assets/clips/referee.jpg";
import scrum from "@/stories/assets/clips/scrum.jpg";

const match = "Springboks vs New Zealand";

const seed = [
  {
    id: "c4",
    title: "Scrum penalty",
    thumbnail: scrum.src,
    duration: "0:09",
    time: "41:25 · 2nd half",
  },
  {
    id: "c6",
    title: "Box kick chase",
    thumbnail: referee.src,
    duration: "0:16",
    time: "55:13 · 2nd half",
  },
  {
    id: "c7",
    title: "Maul try",
    thumbnail: maul.src,
    duration: "0:31",
    time: "61:47 · 2nd half",
  },
];

// The clip moved by `by` places (−1 up, 1 down).
function shift(list, id, by) {
  const from = list.findIndex((c) => c.id === id);
  const to = from + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export default function Reordering() {
  const [clips, setClips] = useState(seed);
  const [dragged, setDragged] = useState(null);

  return (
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
          // The handle is for a pointer: the drag events are the app's to wire.
          draggable
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            setDragged(clip.id);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (dragged)
              setClips((list) =>
                shift(
                  list,
                  dragged,
                  i - list.findIndex((c) => c.id === dragged),
                ),
              );
            setDragged(null);
          }}
          onDragEnd={() => setDragged(null)}
          // The same moves for the keyboard and touch: in the More menu, and Alt+↑/↓ on the card.
          menu={{
            items: [
              {
                key: "up",
                icon: <ArrowUpOutlined />,
                label: "Move up",
                disabled: i === 0,
              },
              {
                key: "down",
                icon: <ArrowDownOutlined />,
                label: "Move down",
                disabled: i === clips.length - 1,
              },
            ],
            onClick: ({ key }) =>
              setClips((list) => shift(list, clip.id, key === "up" ? -1 : 1)),
          }}
          onKeyDown={(e) => {
            const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
            if (!e.altKey || !by) return;
            e.preventDefault();
            setClips((list) => shift(list, clip.id, by));
          }}
        />
      ))}
    </ol>
  );
}
