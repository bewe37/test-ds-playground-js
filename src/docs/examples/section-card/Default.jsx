"use client";

import { useId } from "react";
import { Input } from "antd";
import { SectionCard } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

// A title and a line on what the section is for in the head, its settings in the body.
export default function Default() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <SectionCard title="Profile" description="How others see you.">
        <InputField label="Name" htmlFor={id}>
          <Input id={id} placeholder="Enter a name" />
        </InputField>
      </SectionCard>
    </div>
  );
}
