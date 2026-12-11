"use client";

import { useId, useRef, useState } from "react";
import { CloseOutlined } from "@ant-design/icons";
import { Button, Flex, Input, Typography } from "antd";
import { useConfirm } from "@/components/ConfirmDialog";
import { InputField } from "@/components/InputField";
import { Tooltip } from "@/components/Tooltip";

// Closing a half-filled wizard: it asks only once something's been entered. Untouched, Close just closes.
export default function DiscardChanges() {
  const id = useId();
  const [confirm, confirmHolder] = useConfirm();
  const [name, setName] = useState("");
  const [closed, setClosed] = useState(false);
  const dirty = useRef(false);

  const close = () => {
    if (!dirty.current) return setClosed(true);
    confirm({
      title: "Discard this dataset?",
      content: "What you’ve set up so far isn’t saved.",
      okText: "Discard",
      okButtonProps: { danger: true },
      onOk: () => setClosed(true),
    });
  };

  if (closed) {
    return (
      <Flex vertical gap={8} align="center">
        <Typography.Text>Closed: back to Datasets.</Typography.Text>
        <Button
          onClick={() => {
            dirty.current = false;
            setName("");
            setClosed(false);
          }}
        >
          New dataset
        </Button>
      </Flex>
    );
  }

  return (
    <Flex vertical gap={16} style={{ width: 360, marginInline: "auto" }}>
      <Flex justify="space-between" align="center">
        <Typography.Text strong>New dataset</Typography.Text>
        <Tooltip title="Close">
          <Button
            shape="circle"
            icon={<CloseOutlined />}
            aria-label="Close"
            onClick={close}
          />
        </Tooltip>
      </Flex>
      <InputField label="Dataset name" htmlFor={`${id}-name`}>
        <Input
          id={`${id}-name`}
          placeholder="Super Rugby 2026"
          value={name}
          onChange={(e) => {
            dirty.current = true;
            setName(e.target.value);
          }}
        />
      </InputField>
      {confirmHolder}
    </Flex>
  );
}
