"use client";

import { useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, theme, Typography } from "antd";
import { EmptyState } from "@/components/EmptyState";

const examples = ["3-Point Shot", "Turnover", "Foul", "Rebound"];

// A new code set: nothing to edit yet, so what's missing and the way to add it. A keypad with its key
// wells empty, on the page's own ground, so its plates are filled with that colour (plate).
export default function CodeSet() {
  const { token } = theme.useToken();
  const [codes, setCodes] = useState([]);
  const addCode = () =>
    setCodes((list) => [...list, examples[list.length % examples.length]]);

  if (codes.length) {
    return (
      <Flex vertical gap={8} align="flex-start">
        {codes.map((code, i) => (
          <Typography.Text key={i}>{code}</Typography.Text>
        ))}
        <Button icon={<PlusOutlined />} onClick={addCode}>
          Add code
        </Button>
      </Flex>
    );
  }

  return (
    <EmptyState
      figure="keypad"
      plate={token.colorBgLayout}
      title="No codes yet"
      description="Codes are the events coders tag with this set, like a shot or a foul."
      action={
        <Button type="primary" icon={<PlusOutlined />} onClick={addCode}>
          Add code
        </Button>
      }
    />
  );
}
