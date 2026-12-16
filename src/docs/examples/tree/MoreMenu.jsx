"use client";

import { useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { Tree } from "@/components/Tree";

// `name` is the label as text: it names each row's More button.
const start = [
  { id: "team", parentId: null, label: "Team", name: "Team" },
  { id: "player", parentId: "team", label: "Player", name: "Player" },
  { id: "coach", parentId: "team", label: "Coach", name: "Coach" },
];

const deleteItem = {
  key: "delete",
  icon: <DeleteOutlined />,
  label: "Delete",
  danger: true,
};

// Delete takes the tags under it too.
export default function MoreMenu() {
  const [tags, setTags] = useState(start);
  const remove = (id) =>
    setTags((all) => all.filter((t) => t.id !== id && t.parentId !== id));

  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <Tree
        label="Match tags"
        rootLabel="Match"
        items={tags}
        menuItems={() => [deleteItem]}
        onMenuClick={(key, item) => key === "delete" && remove(item.id)}
      />
    </div>
  );
}
