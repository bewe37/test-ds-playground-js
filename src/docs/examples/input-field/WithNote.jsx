"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField } from "@/components/InputField";

// `extra`: a note under the control, which describes it.
export default function WithNote() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField
        label="Email"
        htmlFor={id}
        extra="We’ll never share your email."
      >
        <Input id={id} type="email" placeholder="name@example.com" />
      </InputField>
    </div>
  );
}
