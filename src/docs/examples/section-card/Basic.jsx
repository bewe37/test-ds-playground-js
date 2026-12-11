"use client";

import { useId, useState } from "react";
import { Input, Select } from "antd";
import { SectionCard, useDraft } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

const competitions = [
  { value: "super-rugby", label: "Super Rugby" },
  { value: "rugby-championship", label: "The Rugby Championship" },
  { value: "six-nations", label: "Six Nations" },
];

export default function Basic() {
  const id = useId();
  const [saved, setSaved] = useState({
    name: "Lions vs Sharks",
    competition: "super-rugby",
  });
  // The card shows the draft; Save keeps it, Cancel drops it.
  const draft = useDraft(saved);
  const named = draft.value.name.trim() !== "";

  return (
    <SectionCard
      title="Basic information"
      description="Its name, and the competition it was played in."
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
        htmlFor={`${id}-name`}
        validateStatus={named ? undefined : "error"}
        help={named ? undefined : "Give the match a name."}
      >
        <Input
          id={`${id}-name`}
          value={draft.value.name}
          status={named ? undefined : "error"}
          onChange={(e) => draft.set((v) => ({ ...v, name: e.target.value }))}
        />
      </InputField>
      <InputField label="Competition" htmlFor={`${id}-competition`}>
        <Select
          id={`${id}-competition`}
          options={competitions}
          value={draft.value.competition}
          onChange={(competition) => draft.set((v) => ({ ...v, competition }))}
        />
      </InputField>
    </SectionCard>
  );
}
