"use client";

import { useId, useState } from "react";
import { InputNumber } from "antd";
import { InputField } from "@/components/InputField";

// A note (extra) answers what's entered, under the control, and changes with it.
export default function WithNote() {
  const id = useId();
  const [before, setBefore] = useState(3);
  const start = Math.max(0, 30 - before);

  return (
    <div style={{ maxWidth: 360, marginInline: "auto" }}>
      <InputField
        label="Before the press"
        htmlFor={`${id}-before`}
        extra={`A press at 0:30 starts the clip at 0:${String(start).padStart(2, "0")}.`}
      >
        <InputNumber
          id={`${id}-before`}
          min={0}
          max={30}
          suffix="s"
          style={{ width: "100%" }}
          value={before}
          onChange={(v) => setBefore(v ?? 0)}
        />
      </InputField>
    </div>
  );
}
