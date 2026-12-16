"use client";

import { Button } from "antd";
import { Dropdown } from "@/components/Dropdown";
import { isApplePlatform } from "@/components/KeyboardShortcut";

// `shortcut` shows an action's keys at the row's end, as a hint: the keys work without the menu.
// ⌘ on Apple keyboards, Ctrl elsewhere (the menu only renders in the browser, once opened).
export default function Shortcuts() {
  const keys = (key, shift) =>
    isApplePlatform()
      ? `${shift ? "⇧" : ""}⌘${key}`
      : `Ctrl+${shift ? "Shift+" : ""}${key}`;

  return (
    <Dropdown
      label="Edit"
      menu={{
        items: [
          { key: "undo", label: "Undo", shortcut: keys("Z") },
          { key: "redo", label: "Redo", shortcut: keys("Z", true) },
          { type: "divider" },
          { key: "cut", label: "Cut", shortcut: keys("X") },
          { key: "copy", label: "Copy", shortcut: keys("C") },
          { key: "paste", label: "Paste", shortcut: keys("V") },
          { type: "divider" },
          { key: "select-all", label: "Select all", shortcut: keys("A") },
        ],
      }}
    >
      <Button>Edit</Button>
    </Dropdown>
  );
}
