"use client";

import { Steps } from "antd";

// The outlined variant, down the page, with a step that failed: an import of last season's matches.
export default function Import() {
  return (
    <Steps
      orientation="vertical"
      variant="outlined"
      current={1}
      status="error"
      items={[
        { title: "Upload file", content: "matches-2024.csv" },
        { title: "Match columns", content: "“Kick-off” isn’t a date." },
        { title: "Import", content: "38 matches" },
      ]}
      style={{ width: 360 }}
    />
  );
}
