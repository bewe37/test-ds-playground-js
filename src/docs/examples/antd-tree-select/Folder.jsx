"use client";

import { useState } from "react";
import { Flex, TreeSelect } from "antd";

const folders = [
  {
    value: "first-team",
    title: "First team",
    children: [
      { value: "set-pieces", title: "Set pieces" },
      { value: "pressing", title: "Pressing" },
    ],
  },
  {
    value: "academy",
    title: "Academy",
    children: [
      { value: "u18", title: "Under 18s" },
      { value: "u23", title: "Under 23s" },
    ],
  },
  { value: "opposition", title: "Opposition" },
];

// Where a playlist is saved, from nested folders. The folder picked is filled; the list floats on the
// outlined surface every popup uses.
export default function Folder() {
  const [folder, setFolder] = useState("pressing");
  const [open, setOpen] = useState(true);
  return (
    <Flex
      vertical
      gap={8}
      style={{ position: "relative", width: 320, minHeight: 300 }}
    >
      <label htmlFor="playlist-folder">Folder</label>
      <TreeSelect
        id="playlist-folder"
        treeData={folders}
        value={folder}
        onChange={setFolder}
        treeDefaultExpandAll
        style={{ width: 280 }}
        open={open}
        onOpenChange={setOpen}
        getPopupContainer={(field) => field.parentElement}
      />
    </Flex>
  );
}
