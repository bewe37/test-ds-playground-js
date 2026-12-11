"use client";

import { useId, useState } from "react";
import { Segmented } from "antd";
import { InputField } from "@/components/InputField";

// A control a <label> can't point at (a Segmented): give the field a labelId and no htmlFor, and the
// control is labelled by the name. The note (extra) answers the choice, so it changes with it.
export default function LabelledBy() {
  const id = useId();
  const [pick, setPick] = useState("one");

  return (
    <div style={{ maxWidth: 360, marginInline: "auto" }}>
      <InputField
        label="Coders pick"
        labelId={`${id}-pick`}
        extra={
          pick === "many"
            ? "Each one picked is added, like the defenders in a double team."
            : "Picking another swaps it, like the player who took a shot."
        }
      >
        <Segmented
          block
          value={pick}
          onChange={setPick}
          options={[
            { value: "one", label: "One" },
            { value: "many", label: "Any number" },
          ]}
        />
      </InputField>
    </div>
  );
}
