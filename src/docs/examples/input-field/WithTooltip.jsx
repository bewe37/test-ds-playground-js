"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField } from "@/components/InputField";

// What the field is for, behind the ⓘ after its name: hover it, or Tab to it. It also describes the control.
export default function WithTooltip() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField
        label="Email"
        htmlFor={id}
        tooltip="Where we send receipts and sign-in links."
      >
        <Input id={id} type="email" placeholder="name@example.com" />
      </InputField>
    </div>
  );
}
