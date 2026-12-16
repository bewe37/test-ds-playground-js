"use client";

import { CopyOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { Tooltip } from "@/components/Tooltip";
import {
  isApplePlatform,
  KeyboardShortcut,
} from "@/components/KeyboardShortcut";

// The label renders only once the tooltip opens, in the browser, so the platform is known.
function Label() {
  return (
    <KeyboardShortcut keys={[isApplePlatform() ? "⌘" : "Ctrl", "C"]}>
      Copy
    </KeyboardShortcut>
  );
}

// The label, then its keys: ⌘ on Apple keyboards, Ctrl elsewhere. aria-keyshortcuts tells a screen
// reader the same.
export default function WithAKeyboardShortcut() {
  return (
    <Tooltip title={<Label />}>
      <Button
        icon={<CopyOutlined />}
        aria-label="Copy"
        aria-keyshortcuts="Meta+C Control+C"
      />
    </Tooltip>
  );
}
