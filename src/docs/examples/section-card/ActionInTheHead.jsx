"use client";

import { useId } from "react";
import { PlusOutlined } from "@ant-design/icons";
import { Button, Input } from "antd";
import { SectionCard } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

// `extra`: one action at the head's end, level with the title. Below 768px it becomes an icon button, its
// words still its name.
export default function ActionInTheHead() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <SectionCard
        title="Profile"
        description="How others see you."
        extra={<Button icon={<PlusOutlined />}>Add email</Button>}
      >
        <InputField label="Name" htmlFor={id}>
          <Input id={id} placeholder="Enter a name" />
        </InputField>
      </SectionCard>
    </div>
  );
}
