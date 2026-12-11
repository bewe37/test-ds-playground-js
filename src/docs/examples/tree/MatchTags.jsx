"use client";

import { useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { useConfirm } from "@/components/ConfirmDialog";
import { Tree } from "@/components/Tree";

// What a match records, as a dataset's Settings shows it: the tags on a match, a tag under another linked
// to it (players and coaches under their team). Pick a row to open it; its ⋯ deletes it, asking first
// when tags under it would go too.
const start = [
  {
    id: "m-competition",
    parentId: null,
    name: "Competition",
    meta: "Exactly 1",
  },
  { id: "m-venue", parentId: null, name: "Venue", meta: "Exactly 1" },
  { id: "m-team", parentId: null, name: "Team", meta: "Exactly 2" },
  {
    id: "m-player",
    parentId: "m-team",
    name: "Player",
    meta: "Up to 15 per team",
  },
  {
    id: "m-coach",
    parentId: "m-team",
    name: "Coach",
    meta: "Exactly 1 per team",
  },
];

const deleteItem = {
  key: "delete",
  icon: <DeleteOutlined />,
  label: "Delete",
  danger: true,
};

/** The ids of every tag under this one, however deep. */
const under = (tags, id) =>
  tags
    .filter((t) => t.parentId === id)
    .flatMap((t) => [t.id, ...under(tags, t.id)]);

export default function MatchTags() {
  const [confirm, modalHolder] = useConfirm();
  const [tags, setTags] = useState(start);
  const [selectedId, setSelectedId] = useState("m-team");

  const remove = (item) => {
    const gone = new Set([item.id, ...under(tags, item.id)]);
    const go = () => {
      const rest = tags.filter((t) => !gone.has(t.id));
      setTags(rest);
      if (gone.has(selectedId)) setSelectedId(rest[0]?.id ?? null);
    };
    if (gone.size === 1) return go();
    const names = tags
      .filter((t) => gone.has(t.id) && t.id !== item.id)
      .map((t) => t.name);
    confirm({
      title: `Delete ${item.name}?`,
      content: `${names.join(" and ")} under it ${names.length === 1 ? "goes" : "go"} with it.`,
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: go,
    });
  };

  return (
    <div style={{ maxWidth: 440, marginInline: "auto" }}>
      <Tree
        label="Match tags"
        rootLabel="Match"
        items={tags.map((t) => ({ ...t, label: t.name }))}
        selectedId={selectedId}
        onSelect={setSelectedId}
        menuItems={() => [deleteItem]}
        onMenuClick={(key, item) => key === "delete" && remove(item)}
      />
      {modalHolder}
    </div>
  );
}
