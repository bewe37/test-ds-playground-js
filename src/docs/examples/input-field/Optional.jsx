"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField } from "@/components/InputField";

// `optional`: "(Optional)" after the name, read as part of the control's name.
export default function Optional() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField label="Name" htmlFor={id} optional>
        <Input id={id} placeholder="Enter a name" />
      </InputField>
    </div>
  );
}
