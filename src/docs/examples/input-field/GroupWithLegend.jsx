"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField, InputFieldGroup } from "@/components/InputField";

// A `legend` makes the group a fieldset named by it, with a `description` under it. Its fields are 16px apart.
export default function GroupWithLegend() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputFieldGroup legend="Profile" description="How others see you.">
        <InputField label="Name" htmlFor={`${id}-name`}>
          <Input id={`${id}-name`} placeholder="Enter a name" />
        </InputField>
        <InputField label="Email" htmlFor={`${id}-email`}>
          <Input
            id={`${id}-email`}
            type="email"
            placeholder="name@example.com"
          />
        </InputField>
      </InputFieldGroup>
    </div>
  );
}
