"use client";

import { useId } from "react";
import { DatePicker, Input, Select } from "antd";
import { SectionCard } from "@/components/SectionCard";
import { InputField } from "@/components/InputField";

// A match's settings: fields in a Section Card, two to a row once .section-form (inside the card) is 720px wide.
// The Dataset can't be changed here, so its help says why.
export default function InACard() {
  const id = useId();

  return (
    <SectionCard title="Basic information">
      <div className="section-form">
        <div className="section-form-fields">
          <InputField label="Match name" htmlFor={`${id}-name`}>
            <Input id={`${id}-name`} defaultValue="Springboks vs New Zealand" />
          </InputField>
          <InputField
            label="Dataset"
            htmlFor={`${id}-dataset`}
            tooltip="Its page comes from this dataset, so it stays with the one it was created in."
          >
            <Select
              id={`${id}-dataset`}
              disabled
              value="rugby-championship"
              options={[
                { value: "rugby-championship", label: "Rugby Championship" },
              ]}
            />
          </InputField>
          <InputField label="Date and time" htmlFor={`${id}-date`}>
            <DatePicker
              id={`${id}-date`}
              showTime={{ format: "HH:mm", minuteStep: 5 }}
              format="MMM D, YYYY HH:mm"
              style={{ width: "100%" }}
            />
          </InputField>
          <InputField label="Video" htmlFor={`${id}-video`} optional>
            <Input id={`${id}-video`} placeholder="Paste a link to the video" />
          </InputField>
        </div>
      </div>
    </SectionCard>
  );
}
