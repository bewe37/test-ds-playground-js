"use client";

import { useId } from "react";
import Link from "next/link";
import { theme as antdTheme } from "antd";
import { CollectionCard } from "@/components/CollectionCard";
import {
  byMonth,
  playlistHref,
  playlistMenuItems,
  playlistMeta,
  playlists,
} from "@/data/playlists";

// What a playlist holds, for the count (“12 clips”) and the empty card (“No clips yet”).
const CLIPS = { one: "clip", other: "clips" };

// The Playlists thumbnail view: a heading for each month they were last edited in, then the cards in
// columns at least 240px wide (one on a phone).
const recent = playlists.slice(6, 11);

export default function ByMonth() {
  const { token } = antdTheme.useToken();
  const id = useId();

  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: token.marginXL }}
    >
      {byMonth(recent).map((month) => (
        <section
          key={month.key}
          aria-labelledby={`${id}-${month.key}`}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: token.marginSM,
          }}
        >
          <h2
            id={`${id}-${month.key}`}
            style={{
              margin: 0,
              color: token.colorText,
              fontSize: token.fontSize,
              lineHeight: token.lineHeight,
              fontWeight: token.fontWeightNormal,
            }}
          >
            {month.label}
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fill, minmax(min(200px, 100%), 1fr))",
              gap: `${token.marginLG}px ${token.margin}px`,
            }}
          >
            {month.playlists.map((playlist) => (
              <CollectionCard
                key={playlist.id}
                name={playlist.name}
                href={playlistHref(playlist)}
                linkAs={Link}
                count={playlist.clips}
                noun={CLIPS}
                thumbnail={playlist.thumbnail}
                meta={playlistMeta(playlist)}
                menu={{ items: playlistMenuItems(playlist) }}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
