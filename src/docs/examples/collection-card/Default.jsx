"use client";

import Link from "next/link";
import { CollectionCard } from "@/components/CollectionCard";
import { playlistMenuItems } from "@/data/playlists";
import scrum from "@/stories/assets/clips/scrum.jpg";

// One playlist: its first clip's picture with the count over it, its name, who owns it and when it last
// changed, and More at the end of the name's row. The whole card is the link.
export default function Default() {
  return (
    <div style={{ width: "100%", maxWidth: 240 }}>
      <CollectionCard
        name="Defence review"
        href="/playlist"
        linkAs={Link}
        count={12}
        noun={{ one: "clip", other: "clips" }}
        thumbnail={scrum.src}
        meta="You · Oct 22"
        menu={{ items: playlistMenuItems({ name: "Defence review" }) }}
      />
    </div>
  );
}
