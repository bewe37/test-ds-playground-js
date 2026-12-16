"use client";

import Link from "next/link";
import { CollectionCard } from "@/components/CollectionCard";
import scrum from "@/stories/assets/clips/scrum.jpg";

// No `menu`: no More button, just the link. For a block that only opens collections, as Home's recent
// playlists.
export default function WithoutMenu() {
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
      />
    </div>
  );
}
