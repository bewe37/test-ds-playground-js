"use client";

import Link from "next/link";
import { Flex, Typography } from "antd";
import { CollectionCard } from "@/components/CollectionCard";
import { playlistMenuItems } from "@/data/playlists";
import maul from "@/stories/assets/clips/maul.jpg";
import referee from "@/stories/assets/clips/referee.jpg";

const CLIPS = { one: "clip", other: "clips" };

// `hovered` shows the hover look without a pointer, for previews like this one.
const states = [
  {
    label: "Hovered: Play and More over the dimmed picture",
    playlist: {
      name: "Defence review",
      clips: 12,
      thumbnail: maul.src,
      meta: "You · Oct 14",
    },
    hovered: true,
  },
  {
    label: "Empty: no clips yet",
    playlist: { name: "New Playlist", clips: 0, meta: "You · Oct 22" },
  },
  {
    label: "Shared with you: Open and Duplicate only",
    playlist: {
      name: "Tuesday team meeting",
      clips: 8,
      thumbnail: referee.src,
      meta: "Amy Clarke · Oct 13",
      sharedBy: "Amy Clarke",
    },
    hovered: true,
  },
];

export default function States() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 16,
      }}
    >
      {states.map(({ label, playlist, hovered }) => (
        <Flex key={label} vertical gap={8}>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {label}
          </Typography.Text>
          <CollectionCard
            name={playlist.name}
            href="/playlist"
            linkAs={Link}
            count={playlist.clips}
            noun={CLIPS}
            thumbnail={playlist.thumbnail}
            meta={playlist.meta}
            menu={{ items: playlistMenuItems(playlist) }}
            hovered={hovered}
          />
        </Flex>
      ))}
    </div>
  );
}
