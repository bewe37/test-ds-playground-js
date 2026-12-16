"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField } from "@/components/InputField";

// `required`: an asterisk after the name (shown, not read) and `aria-required` on the control.
export default function Required() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField label="Email" htmlFor={id} required>
        <Input id={id} type="email" placeholder="name@example.com" />
      </InputField>
    </div>
  );
}
