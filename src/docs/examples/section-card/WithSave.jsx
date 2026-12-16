"use client";

import { useId, useState } from "react";
import { Input } from "antd";
import { SectionCard, useDraft } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

// `save`: edit the name and a dot marks unsaved changes, Cancel appears, and Save says Saved once they're
// kept. Empty it and Save can't be pressed.
export default function WithSave() {
  const id = useId();
  const [saved, setSaved] = useState("John McGinn");
  const draft = useDraft(saved);
  const named = draft.value.trim() !== "";
  return (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <SectionCard
        title="Profile"
        description="How others see you."
        save={{
          dirty: draft.dirty,
          invalid: !named,
          onSave: () => {
            if (!named) return false;
            setSaved(draft.value);
            draft.reset();
          },
          onCancel: draft.reset,
        }}
      >
        <InputField
          label="Name"
          htmlFor={id}
          validateStatus={named ? undefined : "error"}
          help={named ? undefined : "Enter a name to save."}
        >
          <Input
            id={id}
            placeholder="Enter a name"
            value={draft.value}
            onChange={(e) => draft.set(e.target.value)}
          />
        </InputField>
      </SectionCard>
    </div>
  );
}
