"use client";

import { useState } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Typography } from "antd";
import { SectionCard } from "@/components/SectionCard";

export default function HeadAction() {
  const [details, setDetails] = useState(["Name", "Country"]);

  return (
    <SectionCard
      title="Details"
      description="What’s kept about each competition, like a name."
      extra={
        // One action, with an icon: on a phone it becomes an icon button, its words still its name.
        <Button
          icon={<PlusOutlined />}
          onClick={() =>
            setDetails((list) => [...list, `Detail ${list.length + 1}`])
          }
        >
          Add detail
        </Button>
      }
    >
      <Flex vertical gap={8}>
        {details.map((detail) => (
          <Typography.Text key={detail}>{detail}</Typography.Text>
        ))}
      </Flex>
    </SectionCard>
  );
}
