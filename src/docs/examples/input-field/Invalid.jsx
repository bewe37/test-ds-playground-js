"use client";

import { useId, useState } from "react";
import { Input } from "antd";
import { InputField } from "@/components/InputField";

// `help` with `validateStatus="error"`: the words show under the control, it turns red and is marked
// aria-invalid. Type an address to clear it.
export default function Invalid() {
  const id = useId();
  const [email, setEmail] = useState("");
  const invalid = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField
        label="Email"
        htmlFor={id}
        validateStatus={invalid ? "error" : undefined}
        help={invalid ? "Enter an email address to continue." : undefined}
      >
        <Input
          id={id}
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </InputField>
    </div>
  );
}
