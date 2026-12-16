"use client";

import { useId } from "react";
import { Input } from "antd";
import { SectionCard } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

// `collapsible`: the whole head opens and closes the body. Closed, the body can't be reached by Tab or a
// screen reader.
export default function Collapsible() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <SectionCard
        title="Profile"
        description="How others see you."
        collapsible
      >
        <InputField label="Name" htmlFor={id}>
          <Input id={id} placeholder="Enter a name" />
        </InputField>
      </SectionCard>
    </div>
  );
}
