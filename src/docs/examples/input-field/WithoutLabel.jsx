"use client";

import { Input } from "antd";
import { InputField } from "@/components/InputField";

// No `label`: nothing on screen names the control, so its own `aria-label` does. The placeholder is a hint,
// not a name.
export default function WithoutLabel() {
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField>
        <Input type="email" placeholder="name@example.com" aria-label="Email" />
      </InputField>
    </div>
  );
}
