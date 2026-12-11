"use client";

import { useId } from "react";
import { Select } from "antd";
import { SectionCard } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

export default function Collapsible() {
  const id = useId();

  return (
    <SectionCard
      title="Advanced settings"
      description="How the dataset behaves once it’s in use."
      collapsible
    >
      <InputField
        label="Stream targeting"
        htmlFor={`${id}-streams`}
        tooltip="Which video stream a tag applies to."
      >
        <Select
          id={`${id}-streams`}
          defaultValue="none"
          options={[
            { value: "none", label: "None" },
            { value: "camera", label: "By camera angle" },
          ]}
        />
      </InputField>
    </SectionCard>
  );
}
