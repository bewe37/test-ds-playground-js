"use client";

import { useState } from "react";
import { CaretRightFilled } from "@ant-design/icons";
import { Button, Flex, Switch, Typography } from "antd";
import { Tooltip } from "@/components/Tooltip";
import { KeyboardShortcut } from "@/components/KeyboardShortcut";

// A disabled button takes no pointer events, so Tooltip wraps it in a span that does: its tooltip says why it's
// off and what to do about it, in place of its usual label.
export default function DisabledReason() {
  const [annotating, setAnnotating] = useState(true);

  return (
    <Flex vertical gap={16} align="center">
      <Tooltip
        title={
          annotating ? (
            "Post or discard the annotation to play"
          ) : (
            <KeyboardShortcut keys="Space">Play</KeyboardShortcut>
          )
        }
      >
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={<CaretRightFilled />}
          aria-label="Play"
          aria-keyshortcuts="Space"
          disabled={annotating}
        />
      </Tooltip>
      <Flex gap={8} align="center">
        <Switch
          checked={annotating}
          onChange={setAnnotating}
          aria-label="Annotating"
        />
        <Typography.Text>Annotating</Typography.Text>
      </Flex>
    </Flex>
  );
}
