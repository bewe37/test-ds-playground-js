"use client";

import { useId, useState } from "react";
import { DeleteOutlined } from "@ant-design/icons";
import { Select, theme } from "antd";
import { InputField } from "@/components/InputField";
import { Tree } from "@/components/Tree";

const rules = [
  { value: "exactly-1", label: "Exactly 1" },
  { value: "exactly-2", label: "Exactly 2" },
  { value: "up-to-15", label: "Up to 15" },
  { value: "any", label: "Any number" },
];

const start = [
  { id: "m-team", parentId: null, name: "Team", rule: "exactly-2" },
  { id: "m-player", parentId: "m-team", name: "Player", rule: "up-to-15" },
  { id: "m-coach", parentId: "m-team", name: "Coach", rule: "exactly-1" },
  { id: "m-referee", parentId: null, name: "Referee", rule: "exactly-1" },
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

// The tree beside the editor for the tag picked in it, as in the new-dataset flow. The row's quieter
// text (meta) is its rule, so it changes as the rule is changed. Nothing's saved yet in the flow, so
// Delete doesn't ask: the tag goes, with the tags under it.
export default function WithEditor() {
  const { token } = theme.useToken();
  const id = useId();
  const [tags, setTags] = useState(start);
  const [selectedId, setSelectedId] = useState("m-player");
  const selected = tags.find((t) => t.id === selectedId);

  const remove = (tagId) => {
    const gone = new Set([tagId, ...under(tags, tagId)]);
    const rest = tags.filter((t) => !gone.has(t.id));
    setTags(rest);
    if (gone.has(selectedId)) setSelectedId(rest[0]?.id ?? null);
  };

  const items = tags.map((tag) => {
    const parent = tags.find((t) => t.id === tag.parentId);
    const rule = rules.find((r) => r.value === tag.rule).label;
    return {
      id: tag.id,
      parentId: tag.parentId,
      label: tag.name,
      name: tag.name,
      meta: parent ? `${rule} per ${parent.name.toLowerCase()}` : rule,
    };
  });

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) 240px",
        alignItems: "start",
        gap: 16,
      }}
    >
      <Tree
        label="Match tags to edit"
        rootLabel="Match"
        items={items}
        selectedId={selectedId}
        onSelect={setSelectedId}
        menuItems={() => [deleteItem]}
        onMenuClick={(key, item) => key === "delete" && remove(item.id)}
      />
      {selected ? (
        <aside
          aria-label={`${selected.name} settings`}
          style={{
            padding: token.padding,
            border: `1px solid ${token.colorBorderSecondary}`,
            borderRadius: token.borderRadiusLG,
          }}
        >
          <InputField label="How many" htmlFor={`${id}-rule`}>
            <Select
              id={`${id}-rule`}
              options={rules}
              value={selected.rule}
              onChange={(rule) =>
                setTags((list) =>
                  list.map((t) => (t.id === selected.id ? { ...t, rule } : t)),
                )
              }
            />
          </InputField>
        </aside>
      ) : (
        <p style={{ margin: 0, color: token.colorTextSecondary }}>
          Pick a tag in the tree to set it up.
        </p>
      )}
    </div>
  );
}
