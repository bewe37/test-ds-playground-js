"use client";

import Link from "next/link";
import { CollectionCard } from "@/components/CollectionCard";
import { playlistMenuItems } from "@/data/playlists";

// `count` 0: a dashed box saying so, its words built from `noun` ("No clips yet"), and no count. It still
// opens, and More still has its actions.
export default function Empty() {
  return (
    <div style={{ width: "100%", maxWidth: 240 }}>
      <CollectionCard
        name="New playlist"
        href="/playlist"
        linkAs={Link}
        count={0}
        noun={{ one: "clip", other: "clips" }}
        meta="You · Oct 22"
        menu={{ items: playlistMenuItems({ name: "New playlist" }) }}
      />
    </div>
  );
}
