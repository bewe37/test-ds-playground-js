"use client";

import { Steps } from "antd";

// Where someone is in a flow of several steps: the ones done, the current one, and those to come.
export default function NewDataset() {
  return (
    <Steps
      current={2}
      items={[
        { title: "Basics" },
        { title: "Tag types" },
        { title: "Match properties" },
        { title: "Advanced" },
      ]}
      style={{ width: 640 }}
    />
  );
}
