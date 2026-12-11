"use client";

import { useId, useState } from "react";
import { Input, Select } from "antd";
import { InputField } from "@/components/InputField";

const fieldLayouts = [
  { value: "rugby", label: "Rugby" },
  { value: "soccer", label: "Soccer" },
  { value: "basketball", label: "Basketball" },
];

export default function Basic() {
  const id = useId();
  const [name, setName] = useState("Super Rugby 2026");
  const [description, setDescription] = useState("");
  const [field, setField] = useState("rugby");
  const missing = !name.trim();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        maxWidth: 360,
        marginInline: "auto",
      }}
    >
      {/* Required, so no mark. Emptied, it says what to do: the control turns red and is marked invalid. */}
      <InputField
        label="Dataset name"
        htmlFor={`${id}-name`}
        validateStatus={missing ? "error" : undefined}
        help={missing ? "Give the dataset a name to continue." : undefined}
      >
        <Input
          id={`${id}-name`}
          placeholder="Super Rugby 2026"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </InputField>
      <InputField label="Description" htmlFor={`${id}-description`} optional>
        <Input.TextArea
          id={`${id}-description`}
          placeholder="What it’s for, and who codes it"
          autoSize={{ minRows: 2, maxRows: 4 }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </InputField>
      {/* What it's for, behind the ⓘ: hover it, or Tab to it. */}
      <InputField
        label="Field position layout"
        htmlFor={`${id}-field`}
        optional
        tooltip="The field a Location section draws on. Leave empty if sessions don’t code positions."
      >
        <Select
          id={`${id}-field`}
          allowClear
          placeholder="None"
          options={fieldLayouts}
          value={field}
          onChange={setField}
        />
      </InputField>
    </div>
  );
}
