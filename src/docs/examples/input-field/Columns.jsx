"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField, InputFieldGroup } from "@/components/InputField";

// `columns={2}`: two fields to a row while the group is 440px wide or more, one under another below that.
export default function Columns() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 560 }}>
      <InputFieldGroup columns={2}>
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
