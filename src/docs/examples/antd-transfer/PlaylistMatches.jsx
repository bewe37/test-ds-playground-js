"use client";

import { useState } from "react";
import { Transfer } from "antd";

const matches = [
  { key: "m1", title: "Arsenal v Chelsea" },
  { key: "m2", title: "Liverpool v Everton" },
  { key: "m3", title: "Leeds v Burnley" },
  { key: "m4", title: "Spurs v West Ham" },
  { key: "m5", title: "Brighton v Fulham" },
  { key: "m6", title: "Villa v Wolves" },
];

// The matches a playlist draws its clips from: tick some on one side, then Add or Remove moves them
// across. Ticked rows are filled, and keep the same fill under the pointer.
export default function PlaylistMatches() {
  const [inPlaylist, setInPlaylist] = useState(["m2", "m5"]);
  const [ticked, setTicked] = useState(["m1", "m4"]);
  return (
    <Transfer
      dataSource={matches}
      titles={["All matches", "In playlist"]}
      targetKeys={inPlaylist}
      selectedKeys={ticked}
      onChange={setInPlaylist}
      onSelectChange={(source, target) => setTicked([...source, ...target])}
      render={(match) => match.title}
      actions={["Add", "Remove"]}
      showSearch
      locale={{ searchPlaceholder: "Search matches" }}
      styles={{ section: { width: 260, height: 300 } }}
    />
  );
}
