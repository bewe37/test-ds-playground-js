"use client";

import { useState } from "react";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { MediaCard } from "@/components/MediaCard";
import lineout from "@/stories/assets/clips/lineout.jpg";
import maul from "@/stories/assets/clips/maul.jpg";
import scrum from "@/stories/assets/clips/scrum.jpg";

const seed = [
  { id: "a", title: "Lineout steal", thumbnail: lineout.src, duration: "0:14" },
  { id: "b", title: "Scrum penalty", thumbnail: scrum.src, duration: "0:09" },
  { id: "c", title: "Maul try", thumbnail: maul.src, duration: "0:31" },
];

// The list with the clip at `from` moved to `to`.
function move(list, from, to) {
  if (to < 0 || to >= list.length || to === from) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

// `draggable`: a handle takes the number's place on hover. Drag a row: it fades (`dragging`) and a line
// shows where it would land (`dropSide`). The drag is the app's to wire; the same moves sit in More for
// the keyboard and touch.
export default function Draggable() {
  const [clips, setClips] = useState(seed);
  const [drag, setDrag] = useState(null); // { from, over, side }
  const [picked, setPicked] = useState([]);

  return (
    <ol
      aria-label="Clips"
      style={{
        width: "100%",
        maxWidth: 440,
        padding: 0,
        marginBlock: 0,
        listStyle: "none",
      }}
    >
      {clips.map((clip, i) => {
        const to = drag?.side === "after" ? drag.over + 1 : drag?.over;
        const lands =
          drag?.over === i && to !== drag.from && to !== drag.from + 1;
        return (
          <MediaCard
            key={clip.id}
            as="li"
            title={clip.title}
            thumbnail={clip.thumbnail}
            duration={clip.duration}
            index={i + 1}
            selected={picked.includes(clip.id)}
            onSelectedChange={(on) =>
              setPicked((ids) =>
                on ? [...ids, clip.id] : ids.filter((id) => id !== clip.id),
              )
            }
            onClick={() => {}}
            draggable
            dragging={drag?.from === i}
            dropSide={lands ? drag.side : undefined}
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              setDrag({ from: i });
            }}
            onDragOver={(e) => {
              if (!drag) return;
              e.preventDefault();
              const box = e.currentTarget.getBoundingClientRect();
              const side =
                e.clientY < box.top + box.height / 2 ? "before" : "after";
              if (drag.over !== i || drag.side !== side)
                setDrag({ ...drag, over: i, side });
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (lands)
                setClips((list) =>
                  move(list, drag.from, to > drag.from ? to - 1 : to),
                );
              setDrag(null);
            }}
            onDragEnd={() => setDrag(null)}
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
                setClips((list) => move(list, i, key === "up" ? i - 1 : i + 1)),
            }}
          />
        );
      })}
    </ol>
  );
}
