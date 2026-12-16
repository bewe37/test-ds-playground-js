"use client";

import { useId } from "react";
import { Input } from "antd";
import { InputField } from "@/components/InputField";

// A name over the control. `htmlFor` and the control's `id` make the name a label for it.
export default function Default() {
  const id = useId();
  return (
    <div style={{ width: "100%", maxWidth: 320 }}>
      <InputField label="Email" htmlFor={id}>
        <Input id={id} type="email" placeholder="name@example.com" />
      </InputField>
    </div>
  );
}
