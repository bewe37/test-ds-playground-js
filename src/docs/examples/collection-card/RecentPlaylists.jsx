"use client";

import { useState } from "react";
import Link from "next/link";
import { CollectionCard } from "@/components/CollectionCard";
import {
  playlistHref,
  playlistMenuItems,
  playlistMeta,
  playlists,
} from "@/data/playlists";

// What a playlist holds, for the count (“12 clips”) and the empty card (“No clips yet”).
const CLIPS = { one: "clip", other: "clips" };

// The three most recent playlists with clips. Your own get every action; one shared with you, Open and Duplicate.
const recent = playlists.filter((p) => p.clips).slice(0, 3);

export default function RecentPlaylists() {
  const [shown, setShown] = useState(recent);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 16,
      }}
    >
      {shown.map((playlist) => (
        <CollectionCard
          key={playlist.id}
          name={playlist.name}
          href={playlistHref(playlist)}
          linkAs={Link}
          count={playlist.clips}
          noun={CLIPS}
          thumbnail={playlist.thumbnail}
          meta={playlistMeta(playlist)}
          menu={{
            items: playlistMenuItems(playlist),
            onClick: ({ key }) => {
              if (key === "delete")
                setShown((all) => all.filter((p) => p.id !== playlist.id));
            },
          }}
        />
      ))}
    </div>
  );
}
