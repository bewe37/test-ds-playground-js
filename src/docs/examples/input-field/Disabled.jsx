"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField } from "@/components/InputField";

// `disabled` turns the control off and dims its name; the note keeps its colour, since it says why.
export default function Disabled() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField
        label="Email"
        htmlFor={id}
        disabled
        extra="Your organisation manages this address."
      >
        <Input id={id} type="email" placeholder="name@example.com" />
      </InputField>
    </div>
  );
}
