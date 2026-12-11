"use client";

import { useId } from "react";
import { Input, Select } from "antd";
import { SectionCard } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

// A settings page: its cards in .section-stack (16px apart). Inside a card, .section-form around
// .section-form-fields lays them two to a row once the card is 720px wide, one under another when it isn't.
export default function SettingsPage() {
  const id = useId();

  return (
    <div className="section-stack">
      <SectionCard
        title="Basic information"
        description="Its name, what its sessions are called, and the field they’re coded on."
      >
        {/* Inside the card, around its fields: the card's width decides the columns. */}
        <div className="section-form">
          <div className="section-form-fields">
            <InputField label="Dataset name" htmlFor={`${id}-name`}>
              <Input id={`${id}-name`} defaultValue="Super Rugby 2026" />
            </InputField>
            <InputField label="Session name" htmlFor={`${id}-session`}>
              <Input id={`${id}-session`} defaultValue="Match" />
            </InputField>
          </div>
        </div>
      </SectionCard>
      <SectionCard
        title="Advanced settings"
        description="How the dataset behaves once it’s in use."
        collapsible
      >
        <InputField
          label="Field position layout"
          htmlFor={`${id}-layout`}
          optional
        >
          <Select
            id={`${id}-layout`}
            defaultValue="rugby"
            options={[{ value: "rugby", label: "Rugby" }]}
          />
        </InputField>
      </SectionCard>
    </div>
  );
}
