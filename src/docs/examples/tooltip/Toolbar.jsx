"use client";

import { useState } from "react";
import {
  CaretRightFilled,
  ExportOutlined,
  PauseOutlined,
  ShareAltOutlined,
  SoundOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
} from "@ant-design/icons";
import { Button, Flex } from "antd";
import { Tooltip } from "@/components/Tooltip";
import { KeyboardShortcut } from "@/components/KeyboardShortcut";

// A row of icon buttons, each named twice: aria-label for screen readers, Tooltip for the eye. Run the
// pointer along the row: after the first, the one tooltip slides from button to button.
export default function Toolbar() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  return (
    <Flex
      gap={4}
      align="center"
      justify="center"
      role="group"
      aria-label="Clip"
    >
      <Tooltip
        title={<KeyboardShortcut keys=",">Previous frame</KeyboardShortcut>}
      >
        <Button
          type="text"
          icon={<StepBackwardOutlined />}
          aria-label="Previous frame"
          aria-keyshortcuts=","
        />
      </Tooltip>
      {/* Its label follows what pressing it does: Play, then Pause. */}
      <Tooltip
        title={
          <KeyboardShortcut keys="Space">
            {playing ? "Pause" : "Play"}
          </KeyboardShortcut>
        }
      >
        <Button
          type="primary"
          shape="circle"
          icon={playing ? <PauseOutlined /> : <CaretRightFilled />}
          aria-label={playing ? "Pause" : "Play"}
          aria-keyshortcuts="Space"
          onClick={() => setPlaying((p) => !p)}
        />
      </Tooltip>
      <Tooltip title={<KeyboardShortcut keys=".">Next frame</KeyboardShortcut>}>
        <Button
          type="text"
          icon={<StepForwardOutlined />}
          aria-label="Next frame"
          aria-keyshortcuts="."
        />
      </Tooltip>
      <Tooltip
        title={
          <KeyboardShortcut keys="M">
            {muted ? "Unmute" : "Mute"}
          </KeyboardShortcut>
        }
      >
        <Button
          type="text"
          icon={<SoundOutlined />}
          aria-label={muted ? "Unmute" : "Mute"}
          aria-keyshortcuts="M"
          onClick={() => setMuted((m) => !m)}
        />
      </Tooltip>
      <Tooltip title="Export playlist">
        <Button
          type="text"
          icon={<ExportOutlined />}
          aria-label="Export playlist"
        />
      </Tooltip>
      <Tooltip title="Share playlist">
        <Button
          type="text"
          icon={<ShareAltOutlined />}
          aria-label="Share playlist"
        />
      </Tooltip>
    </Flex>
  );
}
